import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveAnalyticsRange,monthStart} from '../src/lib/analytics-range.ts';
import {duration,pace} from '../src/features/garmin/format.ts';
test('Persian month/year boundaries and Saturday partial week',()=>{
  assert.equal(monthStart('2026-12-05'),'2026-11-22');
  const month=resolveAnalyticsRange({range:'month',from:'2026-12-05'},'health','2026-12-05');
  assert.equal(month.from,'2026-11-22'); assert.equal(month.end,'2026-12-21');assert.equal(month.partial,true);
  const year=resolveAnalyticsRange({range:'year',from:'2026-12-05'},'health','2026-12-05');
  assert.equal(year.from,'2026-03-21');assert.equal(year.end,'2027-03-20');
  const week=resolveAnalyticsRange({range:'week'},'health','2026-12-05');
  assert.equal(week.from,'2026-12-05');assert.equal(week.to,'2026-12-05');assert.equal(week.previous,'2026-11-28');
});
test('Range rejects invalid/reversed dates and clamps future dates',()=>{
  const reversed=resolveAnalyticsRange({range:'custom',from:'2026-12-01',to:'2026-11-01'},'health','2026-12-05');
  assert.ok(reversed.error);assert.equal(reversed.from,reversed.to);
  const future=resolveAnalyticsRange({range:'custom',from:'2026-12-01',to:'2030-01-01'},'health','2026-12-05');
  assert.equal(future.to,'2026-12-05');assert.ok(future.error);
  assert.ok(resolveAnalyticsRange({from:'2026-02-30'},'health','2026-12-05').error);
  assert.equal(resolveAnalyticsRange({calendar:'persian',from:'۱۴۰۵/۰۹/۱۴',range:'day'},'health','2026-12-05').from,'2026-12-05');
});
test('Presentation retains zero, missingness and unit-specific pace',()=>{
  assert.equal(duration(null),'—');assert.equal(duration(0),'00:00:00');assert.equal(duration(3661),'01:01:01');
  assert.equal(pace(0),null);assert.equal(pace(null),null);assert.equal(pace(1000/300),'5:00');assert.equal(pace(1,100),'1:40');
});

import {trainingSummary} from '../src/features/garmin/training-summary.ts';
test('Training totals exclude children, retain recorded zero, and separate sports',()=>{
 const row={parentId:null,duration:null,distance:null,groupKey:'running'};
 assert.equal(trainingSummary([row]).duration,null);
 assert.equal(trainingSummary([{...row,duration:0}]).duration,0);
 const result=trainingSummary([{...row,duration:100,distance:1000},{...row,parentId:'parent',duration:80,distance:900},{...row,groupKey:'swimming',duration:50,distance:100}]);
 assert.equal(result.count,2);assert.equal(result.duration,150);assert.deepEqual(result.sports.map(s=>s.distance),[1000,100]);
});
