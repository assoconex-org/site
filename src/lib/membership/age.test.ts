import { describe, expect, it } from "vitest";
import { isMinor, todayInParis } from "./age";

const TODAY = new Date(2026, 11, 15); // 15 December 2026, local time (months start at 0)

describe("isMinor", () => {
    it("is false on the 18th birthday", () => {
        expect(isMinor("2008-12-15", TODAY)).toBe(false);
    });

    it("is true the day before the 18th birthday", () => {
        expect(isMinor("2008-12-16", TODAY)).toBe(true);
    });

    it("is false for an adult", () => {
        expect(isMinor("1995-06-01", TODAY)).toBe(false);
    });

    it("is true for a 12-year-old", () => {
        expect(isMinor("2014-03-10", TODAY)).toBe(true);
    });

    it("is false when the date is empty", () => {
        expect(isMinor("", TODAY)).toBe(false);
    });

    it("is false when the date is not a date", () => {
        expect(isMinor("abc", TODAY)).toBe(false);
    });

    it("is false when the day does not exist", () => {
        expect(isMinor("2010-02-30", TODAY)).toBe(false);
    });

    it("handles a birthday on 29 February", () => {
        // Born 29/02/2008: turns 18 on 1 March 2026 (no 29 February that year)
        expect(isMinor("2008-02-29", new Date(2026, 1, 28))).toBe(true);
        expect(isMinor("2008-02-29", new Date(2026, 2, 1))).toBe(false);
    });
});

describe("todayInParis", () => {
    it.each([
        ["just after midnight in winter", "2026-12-14T23:30:00Z", [2026, 11, 15]],
        ["just after midnight in summer", "2026-07-14T22:30:00Z", [2026, 6, 15]],
        ["just before midnight", "2026-12-15T22:59:00Z", [2026, 11, 15]],
    ])("gives the day in France %s, wherever the code runs", (_case, now, [year, month, day]) => {
        const today = todayInParis(new Date(now));
        expect([today.getFullYear(), today.getMonth(), today.getDate()]).toEqual([year, month, day]);
    });
});
