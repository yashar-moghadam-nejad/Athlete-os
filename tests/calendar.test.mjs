import test from "node:test";
import assert from "node:assert/strict";
import { today,weekStart,plus,parseCalendar,jalali,countdown,isPastWeek,validISO } from "../src/lib/dates.ts";
test("Tehran midnight and Saturday-Friday boundary",()=>{
  assert.equal(today(new Date("2026-11-27T20:29:59Z")),"2026-11-27");
  assert.equal(today(new Date("2026-11-27T20:30:00Z")),"2026-11-28");
  assert.equal(weekStart("2026-11-27"),"2026-11-21");
  assert.equal(weekStart("2026-11-28"),"2026-11-28");
  assert.equal(plus("2026-11-28",6),"2026-12-04");
  assert.equal(isPastWeek("2026-11-27","2026-11-28"),true);
  assert.equal(isPastWeek("2026-11-28","2026-12-01"),false);
});
test("Persian date conversion and leap-day validation",()=>{
  assert.equal(parseCalendar("۱۴۰۵/۰۹/۰۷","persian"),"2026-11-28");
  assert.equal(parseCalendar("1399/12/30","persian"),"2021-03-20");
  assert.equal(parseCalendar("1400/12/30","persian"),null);
  assert.equal(parseCalendar(jalali("2024-02-29"),"persian"),"2024-02-29");
  assert.equal(validISO("2025-02-29"),false);
  assert.equal(parseCalendar("2024/2/29","gregorian"),"2024-02-29");
  assert.equal(parseCalendar("2024-02-30","gregorian"),null);
});
test("Countdown never negative",()=>{
  assert.equal(countdown("2026-11-28","2026-11-28"),"امروز");
  assert.equal(countdown("2026-11-27","2026-11-28"),null);
  assert.equal(countdown("2026-11-29","2026-11-28"),"۱ روز");
});
