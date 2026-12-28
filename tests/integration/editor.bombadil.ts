import { always, eventually } from "@antithesishq/bombadil";
import {
  actions,
  extract,
  registerCustomAction,
  weighted,
} from "@antithesishq/bombadil/browser";
import {
  clicks,
  inputs,
} from "@antithesishq/bombadil/browser/defaults/actions";
import type { RawDraftContentState } from "draft-js";
export {
  noUncaughtExceptions,
  noUnhandledPromiseRejections,
} from "@antithesishq/bombadil/browser/defaults/properties";

const editor = extract(({ document }) => {
  const wrapper = document.querySelector(".EditorWrapper--integration");
  const root = wrapper?.querySelector(":scope > .Draftail-Editor");
  const blocks = Array.from(root?.querySelectorAll("[data-block=true]") ?? []);
  return {
    error: wrapper?.querySelector(".editor")?.getAttribute("data-error") ?? "",
    focused: document.activeElement?.getAttribute("contenteditable") === "true",
    mounted: !!wrapper,
    boxes: root?.querySelectorAll(".public-DraftEditor-content").length ?? 0,
    keys: blocks.map(
      (b) => b.getAttribute("data-offset-key")?.split("-")[0] ?? "",
    ),
    dialogs: document.querySelectorAll(".modal").length,
  };
});
const saved = extract(({ window }) =>
  window.sessionStorage.getItem("integration:content"),
);
const content = () =>
  JSON.parse(saved.current ?? "null") as RawDraftContentState | null;
export const loads = eventually(() => editor.current.boxes === 1);
export const staysMounted = always(
  () => !editor.current.mounted || editor.current.boxes === 1,
);
export const uniqueBlocks = always(() => {
  const { mounted, keys } = editor.current;
  return (
    !mounted ||
    (keys.length > 0 &&
      keys.every(Boolean) &&
      new Set(keys).size === keys.length)
  );
});
export const singleDialog = always(() => editor.current.dialogs <= 1);
export const validRanges = always(
  () =>
    content()?.blocks.every((b) =>
      [...b.inlineStyleRanges, ...b.entityRanges].every(
        (r) =>
          Number.isInteger(r.offset) &&
          r.offset >= 0 &&
          r.length > 0 &&
          r.offset + r.length <= Array.from(b.text).length,
      ),
    ) ?? true,
);
export const validEntities = always(() => {
  const raw = content();
  return (
    !raw ||
    raw.blocks.every(
      (b) =>
        b.entityRanges.every((r) => Object.hasOwn(raw.entityMap, r.key)) &&
        (b.type !== "atomic" ||
          (b.entityRanges.length === 1 && b.entityRanges[0].offset === 0)),
    )
  );
});
export const validDepth = always(
  () =>
    content()?.blocks.every(
      (b) => Number.isInteger(b.depth) && b.depth >= 0 && b.depth <= 6,
    ) ?? true,
);

const focus = registerCustomAction("focusEditor", async (document) => {
  if (!document.querySelector(".modal"))
    document.querySelector<HTMLElement>("[contenteditable=true]")?.focus();
});
const edits = actions(() =>
  editor.current.focused
    ? [
        {
          TypeText: {
            text: {
              Regexp:
                "(abc|こんにちは|🍸| /|[*][*]bold[*][*]|### |- |1[.] |---| )",
            },
          },
        },
      ]
    : [focus()],
);
const keys = actions(() => [
  ...[8, 9, 13, 27, 32, 37, 39, 46].map((code) => ({ PressKey: { code } })),
  ...[9, 13, 37, 39].map((code) => ({ PressKey: { code, shift: true } })),
  ...[66, 73, 90, 89].map((code) => ({ PressKey: { code, ctrl: true } })),
]);
export const interact = weighted([
  [5, edits],
  [6, keys],
  [4, clicks],
  [2, inputs],
  [1, "Wait"],
]);
