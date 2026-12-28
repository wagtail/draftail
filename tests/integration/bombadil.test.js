import { execFile } from "node:child_process";
import { promisify } from "node:util";

it("explores the integration editor", async () => {
  const trace = process.env.BOMBADIL_TRACE;
  const options = trace
    ? ["--reproduce", trace]
    : [
        "--time-limit",
        process.env.BOMBADIL_TIME || "15s",
        "--exit-on-violation",
      ];
  try {
    const { stdout } = await promisify(execFile)(
      "bombadil",
      [
        "browser",
        "test",
        global.ROOT + "?id=tests--integration",
        "tests/integration/editor.bombadil.ts",
        "--headless",
        ...options,
      ],
      { maxBuffer: 16 * 1024 * 1024 },
    );
    console.log(stdout.split("\n").slice(-10).join("\n"));
  } catch (error) {
    throw new Error([error.message, error.stdout, error.stderr].join("\n"));
  }
}, 0);
