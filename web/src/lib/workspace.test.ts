import { describe, expect, it } from "vitest";
import { slugCompanyRole } from "./workspace";

describe("slugCompanyRole", () => {
  it("slugifies company and role", () => {
    expect(slugCompanyRole("BRAVER IT / ITeamly", "Lead Full-Stack Engineer")).toBe(
      "braver_it_iteamly_lead_full_stack_engineer",
    );
  });

  it("falls back when empty", () => {
    expect(slugCompanyRole("!!!", "@@@")).toBe("application");
  });
});
