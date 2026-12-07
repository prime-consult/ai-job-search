import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createRun, getRun, updateRun, appendLog } from "./db";
import { webDataDir } from "./config";

describe("workflow db", () => {
  afterEach(() => {
    const dbPath = path.join(webDataDir(), "app.db");
    // keep db for inspect; just ensure API works
    expect(fs.existsSync(dbPath)).toBe(true);
  });

  it("creates and updates runs", () => {
    const run = createRun("apply", { hello: "world" });
    expect(run.id).toBeTruthy();
    expect(run.status).toBe("queued");
    appendLog(run.id, "hello");
    const updated = updateRun(run.id, { status: "running", step: "guard" });
    expect(updated?.status).toBe("running");
    expect(updated?.step).toBe("guard");
    expect(getRun(run.id)?.logs).toContain("hello");
  });
});
