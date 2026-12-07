import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { runPython } from "./python";
import { workspaceRoot } from "./config";

describe("python bridge", () => {
  it("runs posting_guard on plain text", async () => {
    const tmp = path.join(os.tmpdir(), `guard-test-${Date.now()}.txt`);
    fs.writeFileSync(tmp, "We are hiring a software engineer in Aarhus.\n", "utf8");
    try {
      const result = await runPython(
        "tools/posting_guard.py",
        ["--in", tmp, "--text", "--json"],
        { cwd: workspaceRoot(), timeoutMs: 60_000 },
      );
      // Exit 0/1/2 depending on gate; process must run
      expect(result.stdout.length + result.stderr.length).toBeGreaterThan(0);
      expect([0, 1, 2]).toContain(result.code);
    } finally {
      fs.unlinkSync(tmp);
    }
  }, 90_000);
});
