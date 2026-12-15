import { describe, expect, it } from "vitest";
import { isMinor } from "./age";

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
