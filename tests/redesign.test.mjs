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

test('Six-month previous/next navigation moves exactly six Persian months',()=>{
 const current=resolveAnalyticsRange({range:'half'},'fitness','2026-12-05');
 const previous=resolveAnalyticsRange({range:'half',from:current.previous},'fitness','2026-12-05');
 assert.equal(previous.end,new Date(Date.parse(current.from+'T00:00:00Z')-86400000).toISOString().slice(0,10));
 assert.equal(resolveAnalyticsRange({range:'half',from:previous.next},'fitness','2026-12-05').from,current.from);
});

import {visualSamples} from '../src/lib/chart-data.ts';
test('Visual sampling is bounded, retains extrema and explicit missing paths',()=>{
 const points=Array.from({length:20000},(_,i)=>({x:i,label:String(i),y:i===900?10000:i===1000?null:i%10}));
 const result=visualSamples(points);assert.ok(result.length<3000);assert.ok(result.some(p=>p.y===10000));assert.ok(result.some(p=>p.y===null));assert.equal(points.length,20000);
 assert.equal(visualSamples(points.slice(0,20)).length,20);
});

test("FIT series keeps duplicate timestamps, signed observations and missing values in stable order", async () => {
  const { activitySeries } = await import("../src/features/garmin/fit-series.ts");
  const later = "2026-01-01T10:01:00Z", earlier = "2026-01-01T10:00:00Z";
  const points = activitySeries([
    { timestamp: later, temperature: 0 },
    { timestamp: earlier, temperature: -2 },
    { timestamp: "invalid", temperature: 10 },
    { timestamp: earlier, temperature: "4" },
  ], "temperature");
  assert.deepEqual(points, [
    { x: Date.parse(earlier), y: -2 },
    { x: Date.parse(earlier), y: null },
    { x: Date.parse(later), y: 0 },
  ]);
});

test("multi-year analytics history can be browsed in bounded, contiguous windows", () => {
  const first = resolveAnalyticsRange({ range: "custom", from: "2015-01-01", to: "2025-01-01" }, "health", "2026-01-01");
  assert.equal(first.from, "2015-01-01");
  assert.equal(first.to, "2016-01-01");
  assert.equal(first.next, "2016-01-02");
  assert.ok(first.error);
});

import { activitySharePath, authFlowPath, safeShareReturnTo } from "../src/lib/activity-sharing.ts";
test("activity sharing accepts only exact athlete-scoped relative destinations", () => {
  const target = activitySharePath("12345678-1234-1234-1234-123456789abc", "701");
  assert.equal(safeShareReturnTo(target), target);
  assert.equal(new URL(authFlowPath("/login", target, { error: "invalid" }), "https://example.invalid").searchParams.get("returnTo"), target);
  for (const value of [undefined, null, [target], "", "//example.invalid", "https://example.invalid" + target,
    "/dashboard", "/login?returnTo=" + target, target + "?tab=raw", target + "#x", target + "\n",
    target + "/../701", target.replace("/701", "/%37%30%31"), target.replace("/701", "/abc"), target.replace("/701", "/123456789012345678901")]) {
    assert.equal(safeShareReturnTo(value), undefined);
    assert.equal(authFlowPath("/login", value), "/login");
  }
});

 test('activity history defaults to all; wellness history stays in navigable annual windows',()=>{
  const now='2026-12-05';
  assert.equal(resolveAnalyticsRange({},'activities',now).range,'all');
  assert.equal(resolveAnalyticsRange({range:'month'},'activities',now).from,'2026-11-22');
  for(const section of ['health','recovery','fitness']) {
    const current=resolveAnalyticsRange({range:'all'},section,now);
    assert.equal(current.range,'all'); assert.equal(current.from,'2026-03-21');
    const previous=resolveAnalyticsRange({range:'all',from:current.previous},section,now);
    assert.equal(previous.end,'2026-03-20');
    assert.equal(resolveAnalyticsRange({range:'all',from:previous.next},section,now).from,current.from);
  }
});
