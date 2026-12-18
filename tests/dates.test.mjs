import { test } from "node:test";
import assert from "node:assert/strict";
import { isDayKey, toDayKey, addDays, diffDays, weekday, mondayOf, isoWeek, addMonths, todayKey, formatDate } from "../js/dates.js";

test("isDayKey erkennt nur echte Kalendertage", () => {
  assert.equal(isDayKey("2026-02-28"), true);
  assert.equal(isDayKey("2028-02-29"), true);   // Schaltjahr
  assert.equal(isDayKey("2026-02-29"), false);
  assert.equal(isDayKey("2026-02-31"), false);
  assert.equal(isDayKey("2026-13-01"), false);
  assert.equal(isDayKey("26-1-1"), false);
  assert.equal(isDayKey(null), false);
});

test("toDayKey wandelt Altformate um und lehnt Müll ab", () => {
  assert.equal(toDayKey("2026-09-24T10:00:00Z"), "2026-09-24");
  assert.equal(toDayKey(new Date(2026, 8, 24)), "2026-09-24");
  assert.equal(toDayKey("kein datum"), null);
  assert.equal(toDayKey(42), null);
});

test("addDays und diffDays über Monats- und Jahresgrenzen", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(diffDays("2026-12-18", "2027-01-01"), 14);
  assert.equal(diffDays("2027-01-01", "2026-12-18"), -14);
});

test("Wochentag beginnt am Montag, ISO-Woche stimmt", () => {
  assert.equal(weekday("2026-12-14"), 0);        // Montag
  assert.equal(weekday("2026-12-20"), 6);        // Sonntag
  assert.equal(mondayOf("2026-12-18"), "2026-12-14");
  assert.equal(mondayOf("2026-12-14"), "2026-12-14");
  assert.equal(isoWeek("2026-12-31"), 53);       // 2026 beginnt an einem Donnerstag
  assert.equal(isoWeek("2027-01-04"), 1);
});

test("addMonths kürzt auf den letzten Tag des Zielmonats", () => {
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2026-11-15", 2), "2027-01-15");
});

test("todayKey und formatDate", () => {
  assert.equal(todayKey(new Date(2026, 0, 5)), "2026-01-05");
  assert.equal(formatDate("2026-09-24"), "24.09.2026");
});
