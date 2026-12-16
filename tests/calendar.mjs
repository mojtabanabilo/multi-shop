import assert from "node:assert/strict";
import {
  toGregorian, calendarParts, monthInfo, toApiDateTime, splitDateTime,
} from "../src/utils/calendar.ts";

for (const [language, year, month, day, expected] of [
  ["fa", 1399, 12, 30, "2021-03-20"],
  ["fa", 1400, 1, 1, "2021-03-21"],
  ["fa", 1403, 1, 1, "2024-03-20"],
  ["fa", 1403, 12, 30, "2025-03-20"],
  ["fa", 1404, 1, 1, "2025-03-21"],
  ["fa", 1405, 1, 1, "2026-03-21"],
  ["en", 2024, 2, 29, "2024-02-29"],
]) {
  const date = { year, month, day };
  assert.equal(toGregorian(date, language), expected);
  assert.deepEqual(calendarParts(expected, language), date);
}

assert.equal(monthInfo(1404, 12, "fa").length, 29);
assert.equal(monthInfo(1403, 12, "fa").length, 30);
assert.equal(monthInfo(1405, 1, "fa").offset, 0);
assert.equal(monthInfo(2024, 2, "en").length, 29);
assert.throws(() => toGregorian({ year: 1404, month: 12, day: 30 }, "fa"));
assert.throws(() => toGregorian({ year: 2025, month: 2, day: 29 }, "en"));

for (const zone of ["Asia/Tehran", "America/New_York", "UTC"]) {
  process.env.TZ = zone;
  const value = toApiDateTime("2026-03-21", "00:05");
  assert.deepEqual(splitDateTime(value), { date: "2026-03-21", time: "00:05" });
  if (zone === "Asia/Tehran") assert.equal(value, "2026-03-21T00:05:00+03:30");
}

assert.throws(() => toApiDateTime("2025-02-29", "12:30"));
