import { describe, expect, it } from "vitest";
import { NAV } from "./nav";
import { navToText, textToNav } from "./navText";

describe("navigation text", () => {
  it("round-trips the default menu", () => {
    expect(textToNav(navToText(NAV)).nav).toEqual(NAV);
  });
  it("rejects unsafe links and orphan items", () => {
    expect(textToNav("Home | javascript:alert(1)").error).toBeTruthy();
    expect(textToNav("- About | /about").error).toBeTruthy();
    expect(textToNav("Institution").error).toBeTruthy();
  });
});
