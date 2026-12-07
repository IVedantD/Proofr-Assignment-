import { describe, expect, it } from "vitest";

import { defaultProfile, findFounder, rankFounders, scoreMatch } from "@/lib/data";

describe("scoreMatch", () => {
  it("gives no score when nothing is shared", () => {
    const founder = findFounder("ananya-das");
    expect(founder).toBeDefined();
    if (founder === undefined) {
      return;
    }
    const empty = {
      ...defaultProfile,
      education: [],
      pastCompanies: [],
      skills: [],
      interests: [],
      cities: [],
    };
    expect(scoreMatch(empty, founder).score).toBe(0);
  });

  it("ranks a founder sharing school and company first", () => {
    expect(rankFounders(defaultProfile)[0]?.founder.id).toBe("aarav-mehta");
  });
});
