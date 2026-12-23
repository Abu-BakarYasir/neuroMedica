import { describe, expect, it } from "vitest";
import { safeNextPath } from "@/lib/auth/safe-next";
import { initials } from "@/lib/auth/user-display";

describe("safeNextPath", () => {
  it("keeps paths on this site", () => {
    expect(safeNextPath("/protected/chat?id=1#end", "/")).toBe("/protected/chat?id=1#end");
  });
  it.each([null, "", "https://evil.test", "//evil.test", "/\\evil.test", "/\t/evil.test", ".evil.test", "@evil.test"])(
    "falls back for %j",
    (next) => expect(safeNextPath(next, "/home")).toBe("/home"),
  );
});

describe("initials", () => {
  it("uses first and last names and ignores the title", () => {
    expect(initials("Dr. Test Middle Clinician")).toBe("TC");
    expect(initials("tester")).toBe("T");
    expect(initials("  ")).toBe("");
  });
});
