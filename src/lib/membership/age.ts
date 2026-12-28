const AGE_OF_MAJORITY = 18;
const DATE_INPUT_FORMAT = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Whether someone born on `birthDate` is under 18 on `today`.
 * Used by the form to show the parent block, and by the server to check it.
 *
 * @param birthDate the value of an `<input type="date">`: "YYYY-MM-DD", or "" while empty
 * @param today defaults to today in France; passed by tests to get a fixed date
 * @returns false when the date is empty or invalid: the "required" check reports that, not this rule
 */
export function isMinor(birthDate: string, today: Date = todayInParis()): boolean {
    const match = DATE_INPUT_FORMAT.exec(birthDate);
    if (!match) {
        return false;
    }
    const [year, month, day] = match.slice(1).map(Number);

    // Read the parts ourselves: new Date("YYYY-MM-DD") reads the date in UTC and can shift it by one day.
    const birth = new Date(year, month - 1, day);
    if (birth.getMonth() !== month - 1 || birth.getDate() !== day) {
        return false; // a day that does not exist, like 30 February
    }

    // Born on 29 February: in a year without one, Date rolls the 18th birthday over to 1 March.
    const eighteenthBirthday = new Date(year + AGE_OF_MAJORITY, month - 1, day);
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return eighteenthBirthday > startOfToday;
}

const PARIS_DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }); // "2026-12-15"

/**
 * Today's date in France, wherever the code runs. The server is on UTC: just after midnight,
 * it would still be on the day before, and disagree with the browser about an 18th birthday.
 */
export function todayInParis(now: Date = new Date()): Date {
    const [year, month, day] = PARIS_DAY.format(now).split("-").map(Number);
    return new Date(year, month - 1, day);
}
