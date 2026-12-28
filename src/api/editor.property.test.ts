import * as hegel from "@hegeldev/hegel";
import * as g from "@hegeldev/hegel/generators";
import {
  ContentState,
  EditorState,
  Modifier,
  RichUtils,
  convertFromRaw,
  convertToRaw,
} from "draft-js";
import DraftUtils from "./DraftUtils";
import behavior from "./behavior";

const part = (minSize = 0) =>
  g
    .arrays(g.sampledFrom(["x", "é", "e\u0301", "界", "אב", "🍸", "👩‍💻"]), {
      minSize,
      maxSize: 8,
    })
    .map((xs) => xs.join(""));
const position = (maxValue: number) => g.integers({ minValue: 0, maxValue });
function select(
  state: EditorState,
  start: number,
  end = start,
  backward = false,
) {
  return EditorState.forceSelection(
    state,
    state.getSelection().merge({
      anchorOffset: backward ? end : start,
      focusOffset: backward ? start : end,
      isBackward: backward,
    }),
  );
}
function at(text: string, start: number, end = start, backward = false) {
  return select(
    EditorState.createWithContent(ContentState.createFromText(text)),
    start,
    end,
    backward,
  );
}
const blocks = (state: EditorState) =>
  state.getCurrentContent().getBlocksAsArray();
const texts = (state: EditorState) => blocks(state).map((b) => b.getText());
function reversible(before: EditorState, after: EditorState) {
  const undone = EditorState.undo(after);
  expect(undone.getCurrentContent()).toBe(before.getCurrentContent());
  expect(EditorState.redo(undone).getCurrentContent()).toBe(
    after.getCurrentContent(),
  );
  for (const block of blocks(after))
    expect(block.getCharacterList().size).toBe(block.getLength());
}
function property(name: string, fn: (tc: hegel.TestCase) => void) {
  it(name, () => hegel.test(fn, { testCases: 100 }));
}

property(
  "soft and hard breaks replace exactly the selected text in either direction",
  (tc) => {
    const left = tc.draw(part()),
      middle = tc.draw(part()),
      right = tc.draw(part());
    const state = at(
      left + middle + right,
      left.length,
      left.length + middle.length,
      tc.draw(g.booleans()),
    );
    const soft = DraftUtils.addLineBreak(state);
    expect(texts(soft)).toEqual([left + "\n" + right]);
    expect(soft.getSelection().getFocusOffset()).toBe(left.length + 1);
    reversible(state, soft);
    const hard = DraftUtils.insertNewUnstyledBlock(state);
    expect(texts(hard)).toEqual([left, right]);
    expect(DraftUtils.getSelectedBlock(hard).getType()).toBe("unstyled");
    expect(hard.getSelection().getFocusOffset()).toBe(0);
    reversible(state, hard);
  },
);

property(
  "splitting a multi-block selection preserves outer fragments and untouched siblings",
  (tc) => {
    const [first, last] = [tc.draw(part()), tc.draw(part())];
    const state = EditorState.createWithContent(
      ContentState.createFromText(
        ["before", first + "x", "deleted", "x" + last, "after"].join("\n"),
      ),
    );
    const all = blocks(state);
    const range = state.getSelection().merge({
      anchorKey: all[1].getKey(),
      anchorOffset: first.length,
      focusKey: all[3].getKey(),
      focusOffset: 1,
    });
    const selected = EditorState.forceSelection(state, range);
    const split = DraftUtils.insertNewUnstyledBlock(selected);
    expect(texts(split)).toEqual(["before", first, last, "after"]);
    expect(blocks(split)[0]).toBe(all[0]);
    expect(blocks(split)[3]).toBe(all[4]);
    reversible(selected, split);
  },
);

property(
  "horizontal rules replace a selection with one immutable entity and removal restores a paragraph",
  (tc) => {
    const l = tc.draw(part()),
      r = tc.draw(part()),
      m = tc.draw(part());
    const state = at(l + m + r, l.length, l.length + m.length);
    const inserted = DraftUtils.addHorizontalRuleRemovingSelection(state);
    expect(texts(inserted)).toEqual([l, " ", r]);
    const block = blocks(inserted)[1];
    expect(block.getType()).toBe("atomic");
    const key = block.getEntityAt(0);
    const entity = inserted.getCurrentContent().getEntity(key);
    expect(entity.getType()).toBe("HORIZONTAL_RULE");
    expect(entity.getMutability()).toBe("IMMUTABLE");
    reversible(state, inserted);
    const removed = DraftUtils.removeBlockEntity(inserted, key, block.getKey());
    expect(texts(removed)).toEqual([l, "", r]);
    expect(DraftUtils.getSelectedBlock(removed).getType()).toBe("unstyled");
    expect(removed.getSelection().getFocusKey()).toBe(block.getKey());
    reversible(inserted, removed);
  },
);

property(
  "link detection requires full coverage and expansion preserves direction",
  (tc) => {
    const l = tc.draw(part(1)),
      link = tc.draw(part(1)),
      r = tc.draw(part(1));
    const end = l.length + link.length;
    const state = at(l + link + r, l.length, end);
    const content = state
      .getCurrentContent()
      .createEntity("LINK", "MUTABLE", { url: r });
    const key = content.getLastCreatedEntityKey();
    const linked = RichUtils.toggleLink(state, state.getSelection(), key);
    const a = tc.draw(position((l + link + r).length - 1));
    const b = tc.draw(
      g.integers({ minValue: a + 1, maxValue: (l + link + r).length }),
    );
    const backward = tc.draw(g.booleans());
    const selected = select(linked, a, b, backward);
    expect(DraftUtils.getSelectionEntity(selected)).toBe(
      a >= l.length && b <= end ? key : undefined,
    );
    const expanded = DraftUtils.getEntitySelection(selected, key);
    expect([
      expanded.getStartOffset(),
      expanded.getEndOffset(),
      expanded.getIsBackward(),
    ]).toEqual([l.length, end, backward]);
  },
);

property(
  "markdown removes only delimiters and preserves existing link and style metadata",
  (tc) => {
    const [pattern, type] = tc.draw(
      g.sampledFrom([
        ["**", "BOLD"],
        ["__", "BOLD"],
        ["_", "ITALIC"],
        ["*", "ITALIC"],
        ["~~", "STRIKETHROUGH"],
        ["`", "CODE"],
      ]),
    );
    const prefix = tc.draw(g.booleans()) ? tc.draw(part(1)) + " " : "";
    const body = tc.draw(part(1)),
      suffix = tc.draw(part());
    const input = prefix + pattern + body + pattern;
    const range = behavior.handleBeforeInputInlineStyle(input, [{ type }]);
    expect(behavior.handleBeforeInputInlineStyle(input, [])).toBe(false);
    if (!range) throw Error("enabled shortcut not recognized");
    expect(range).toEqual({
      type,
      pattern,
      start: prefix.length,
      end: input.length,
    });
    const start = prefix.length + pattern.length;
    const state = at(input + suffix, start, start + body.length);
    const content = state
      .getCurrentContent()
      .createEntity("LINK", "MUTABLE", { url: body });
    const key = content.getLastCreatedEntityKey();
    const linked = RichUtils.toggleLink(state, state.getSelection(), key);
    const ready = select(
      RichUtils.toggleInlineStyle(linked, "UNDERLINE"),
      input.length,
    );
    const result = DraftUtils.applyMarkdownStyle(ready, range, " ");
    expect(texts(result)).toEqual([prefix + body + " " + suffix]);
    const block = blocks(result)[0];
    for (let i = prefix.length; i < prefix.length + body.length; i++) {
      expect(block.getInlineStyleAt(i).toArray().sort()).toEqual(
        [type, "UNDERLINE"].sort(),
      );
      expect(block.getEntityAt(i)).toBe(key);
    }
    expect(block.getInlineStyleAt(prefix.length + body.length).size).toBe(0);
    reversible(ready, result);
  },
);

property(
  "command prompts respect focus, whitespace, selection and trailing text",
  (tc) => {
    const left = tc.draw(part()),
      right = tc.draw(part()),
      word = tc.draw(part(1));
    const query = tc.draw(
      g.sampledFrom([
        "/",
        "/" + word,
        "/ " + word,
        "/" + word + " x",
        "/" + word + " x y",
      ]),
    );
    const cursor = left.length + query.length;
    const state = at(left + query + right, cursor);
    const valid =
      !query.startsWith("/ ") && query.split(" ").length <= (left ? 1 : 2);
    expect(DraftUtils.getCommandPalettePrompt(state)?.text ?? null).toBe(
      valid ? query : null,
    );
    expect(
      DraftUtils.getCommandPalettePrompt(select(state, 0, cursor)),
    ).toBeNull();
    const blurred = EditorState.acceptSelection(
      state,
      state.getSelection().merge({ hasFocus: false }),
    );
    expect(DraftUtils.getCommandPalettePrompt(blurred)).toBeNull();
    const result = DraftUtils.removeCommandPalettePrompt(state);
    if (valid) {
      expect(texts(result)).toEqual([left + right]);
      reversible(state, result);
    } else expect(result).toBe(state);
  },
);

property(
  "random edit histories match a plain text model across undo, redo and raw conversion",
  (tc) => {
    let state = at("", 0);
    const past: string[][] = [],
      future: string[][] = [];
    let model = [""];
    for (const action of tc.draw(
      g.arrays(g.sampledFrom(["type", "split", "break", "undo", "redo"]), {
        minSize: 2,
        maxSize: 24,
      }),
    )) {
      if (action === "undo" || action === "redo") {
        const undo = action === "undo";
        const previous = (undo ? past : future).pop();
        if (previous) {
          (undo ? future : past).push(model);
          model = previous;
        }
        state = undo ? EditorState.undo(state) : EditorState.redo(state);
      } else {
        past.push(model);
        future.length = 0;
        model = model.slice();
        const last = model.length - 1;
        state = EditorState.moveFocusToEnd(state);
        if (action === "split") {
          state = DraftUtils.insertNewUnstyledBlock(state);
          model.push("");
        } else if (action === "break") {
          state = DraftUtils.addLineBreak(state);
          model[last] += "\n";
        } else {
          const text = tc.draw(part(1));
          state = EditorState.push(
            state,
            Modifier.insertText(
              state.getCurrentContent(),
              state.getSelection(),
              text,
            ),
            "insert-fragment",
          );
          model[last] += text;
        }
      }
      expect(texts(state)).toEqual(model);
      const raw = convertToRaw(state.getCurrentContent());
      expect(convertToRaw(convertFromRaw(raw))).toEqual(raw);
    }
  },
);

property(
  "paste enforces the configured allowlist, preserves text and is idempotent",
  (tc) => {
    const text = tc.draw(part(1));
    const allowed = tc.draw(
      g.arrays(g.sampledFrom(["BOLD", "ITALIC", "CODE"]), {
        unique: true,
        maxSize: 3,
      }),
    );
    const type = tc.draw(
      g.sampledFrom(["header-two", "blockquote", "code-block"]),
    );
    const keepBlock = tc.draw(g.booleans());
    const options = {
      maxListNesting: 1,
      enableHorizontalRule: false,
      enableLineBreak: false,
      blockTypes: keepBlock ? [{ type }] : [],
      inlineStyles: allowed.map((type) => ({ type })),
      entityTypes: [],
    };
    let state = at(text, 0, text.length);
    state = RichUtils.toggleBlockType(state, type);
    for (const style of ["BOLD", "ITALIC", "CODE", "STRIKETHROUGH"])
      state = RichUtils.toggleInlineStyle(state, style);
    const filtered = behavior.filterPaste(options, state);
    const block = blocks(filtered)[0];
    expect(block.getText()).toBe(text);
    expect(block.getType()).toBe(keepBlock ? type : "unstyled");
    for (let i = 0; i < text.length; i++)
      expect(block.getInlineStyleAt(i).toArray().sort()).toEqual(
        [...allowed].sort(),
      );
    expect(
      convertToRaw(behavior.filterPaste(options, filtered).getCurrentContent()),
    ).toEqual(convertToRaw(filtered.getCurrentContent()));
  },
);

property(
  "block shortcuts only activate enabled formats and preserve the suffix metadata",
  (tc) => {
    const [mark, type] = tc.draw(
      g.sampledFrom([
        ["### ", "header-three"],
        ["- ", "unordered-list-item"],
        ["1. ", "ordered-list-item"],
        ["> ", "blockquote"],
        ["```", "code-block"],
      ]),
    );
    const suffix = tc.draw(part(1));
    expect(behavior.handleBeforeInputBlockType(mark, [])).toBe(false);
    expect(behavior.handleBeforeInputBlockType(mark, [{ type }])).toBe(type);
    const selected = at(
      mark + suffix,
      mark.length,
      mark.length + suffix.length,
    );
    const state = RichUtils.toggleInlineStyle(selected, "BOLD");
    const result = DraftUtils.resetBlockWithType(state, type, suffix);
    const block = blocks(result)[0];
    expect(block.getType()).toBe(type);
    expect(block.getText()).toBe(suffix);
    expect(block.getCharacterList().every((c) => c!.hasStyle("BOLD"))).toBe(
      true,
    );
    expect(result.getSelection().getFocusOffset()).toBe(0);
    reversible(state, result);
  },
);

property(
  "the command palette keeps visible controls in configuration order and respects feature flags",
  (tc) => {
    const commands = tc.draw(g.booleans());
    const enableHorizontalRule = tc.draw(g.booleans());
    const blockTypes = tc
      .draw(
        g.arrays(
          g.sampledFrom(["header-two", "blockquote", "ordered-list-item"]),
          { maxSize: 3, unique: true },
        ),
      )
      .map((type) => ({ type }));
    const entityTypes = tc.draw(g.booleans())
      ? [{ type: "LINK", label: "link", source: () => null }]
      : [];
    const palette = behavior.getCommandPalette({
      commands,
      enableHorizontalRule,
      blockTypes: [
        ...blockTypes,
        { type: "hidden", label: null, description: null },
      ],
      entityTypes,
    });
    const expected = [
      ...blockTypes.map((b) => b.type),
      ...entityTypes.map((e) => e.type),
      ...(enableHorizontalRule ? ["HORIZONTAL_RULE"] : []),
    ];
    expect(
      palette.flatMap((group) => group.items?.map((item) => item.type) ?? []),
    ).toEqual(commands ? expected : []);
  },
);

property(
  "Enter outdents an empty list one level at a time before exiting the list",
  (tc) => {
    const type = tc.draw(
      g.sampledFrom(["ordered-list-item", "unordered-list-item"]),
    );
    const depth = tc.draw(position(6));
    const text = tc.draw(part(1));
    const item = { type, entityRanges: [], inlineStyleRanges: [], data: {} };
    const content = convertFromRaw({
      entityMap: {},
      blocks: [
        { ...item, key: "first", text: "", depth },
        { ...item, key: "next", text, depth: 0 },
      ],
    });
    let state = EditorState.createWithContent(content);
    for (let level = depth; level >= 0; level--) {
      const next = DraftUtils.handleHardNewline(state);
      if (!next) throw Error("empty list did not handle Enter");
      const [first, sibling] = blocks(next);
      expect(first.getType()).toBe(level === 0 ? "unstyled" : type);
      expect(first.getDepth()).toBe(Math.max(0, level - 1));
      expect(sibling).toBe(content.getLastBlock());
      expect(next.getSelection().getStartKey()).toBe("first");
      reversible(state, next);
      state = next;
    }
    expect(DraftUtils.handleHardNewline(state)).toBe(false);
  },
);
