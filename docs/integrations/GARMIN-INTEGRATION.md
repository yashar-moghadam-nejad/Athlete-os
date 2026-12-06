# Athlete OS — Phase 2: Garmin Connect Integration

> Phase 2 design and provider research. For current behavior and sharing, see [scope](../product/CURRENT_SCOPE.md), [security](../security/SECURITY_MODEL.md) and [operations](GARMIN-OPERATIONS.md). Read the [MCP readiness terms note](MCP_READINESS.md) before considering external transfer.
**Status:** Product scope approved by owner in the design conversation; technical assumptions must be validated during implementation.
**Baseline:** staging at 400698c9d3bd0b68af586bca56af1624eb539a4b (PR #34 merged).
**Target:** feature/garmin-integration; PR to staging. No production deployment or automatic merge.
**Product:** Private personal athlete application, Garmin Fenix 8 Solar, Persian RTL, mobile first. Existing Next.js App Router, TypeScript, PostgreSQL, Prisma, Auth.js and Darkube staging architecture remain.

## 1. Product decision and boundaries
Implement official Garmin Connect Personal API read-only ingestion, durable storage, historical and incremental synchronization, and Persian views for the explicitly selected health/fitness metrics and ALL recorded activities. All activity types/subtypes the watch or Garmin account may return must be supported, including unknown future types and multisport. Keep full raw payloads for selected datasets and full activity detail/FIT when available, even fields not yet mapped. This is not permission to call unrelated endpoints or collect unrelated health data.
Preserve existing race management/countdown, body analysis/InBody, authentication, settings and coach assignment. Do not revive weekly training planner or Workout Builder. No Garmin writeback, workout prescriptions, AI, proprietary readiness score, nutrition, Body Battery, standalone weight/SpO2 dataset, or unrelated features. Sleep SpO2 and other fields inside full sleep data are in scope. Existing body analysis stays independent.
This document supersedes the older "Garmin future/out of scope" statement ONLY for phase 2; historical phase-1 docs/migrations remain intact. Update AGENTS.md current scope accordingly. Verify staging still contains removal migration before starting.

### Personal API privacy and access
One Garmin account belonging to the athlete. Garmin Personal API is intended for access to one's own data; do not make a commercial multi-user integration. Read current Garmin Personal API terms, including storage, sharing, and use by coach, before enabling real data sharing. Default deny coach access to Garmin data (including dashboard, detail, raw export, GPS, actions), with no effect on existing coach permissions for other modules. Enable explicit athlete-granted read-only coach access only after terms permit it and the owner confirms the sharing policy. Only athlete/operator controls connection and sync. No secret exposure to coach or client.
Garmin data is sensitive health/location data. Server-side auth/scope on every read/write/export, private cache/no-store where appropriate, no external map/analytics sharing of GPS by default; redact logs and errors. Do not commit credentials, bearer tokens, real responses, FIT files, screenshots of actual data, or DB dumps; synthetic fixtures only. Set API key in trusted runtime secret (GARMIN_PERSONAL_API_KEY), not NEXT_PUBLIC_, never prompt for it in chat or send it to Codex. Define documented disconnect/revoke, rotation, and owner-controlled deletion/export policy; respect Garmin terms. No automatic deletion of stored history on disconnect unless required by terms or explicit owner action.

## 2. Official source and capability discovery
- https://developer.garmin.com/gc-developer-program/personal/personal-api/
- https://developer.garmin.com/gc-developer-program/personal/personal-faq
- https://developer.garmin.com/gc-developer-program/personal/swagger-docs
- https://github.com/garmin/connect-personal-api-python (official reference, not a requirement to add a Python service)
- https://developer.garmin.com/fit/ (official FIT profile, SDK and message definitions)
Use official API only, not unofficial Garmin Connect reverse-engineering/scraping, password login or enterprise-only endpoints. Record access date and documented endpoints, method, pagination/range limits, timezone, ID semantics, field mappings and source precedence in docs/integrations/GARMIN-CAPABILITIES.md. Do not invent field names, URLs, limits or credentials. If official docs cannot be reached in sandbox, identify missing evidence, do not claim verified live access, use documented reference and synthetic tests.
Official FAQ describes POST https://personal.connectapi.garmin.com/personalapitoken-service/personal-api/personal-api-key/token with Authorization: ApiKey <secret>; use resulting bearer access token for official GET endpoints. Token valid up to 24 h or key expiration, no refresh token; re-exchange key as required, prevent refresh stampede. Confirm latest contract and response fields. Never log headers, raw URLs with sensitive query values or token response. Retry 401 once after renewed token; distinguish invalid/expired/revoked key, unauthorized, unsupported, missing data, quota, transient failure. Respect Retry-After/rate limits. No unbounded retries.
Capability matrix must cover each selected metric and dataset; mark DOCUMENTED, LIVE_VERIFIED, UNSUPPORTED, NOT_AVAILABLE_FOR_DEVICE, or NOT_VERIFIED (avoid conflating these). Official reference includes daily summaries, steps, heart rate, stress, sleep/summaries, HRV, VO2 max, activity types/search and detail/download functions; check exact current methods and schemas. Confirm respiration sources, sleep details and Lactate Threshold HR (may not be available independently; only use explicit validated source, never infer from maximum HR). Some activity details may be in FIT only. Test live connection later on trusted staging with owner-provided runtime secret; fixtures cannot prove account access. Do not block unrelated supported datasets when one is unavailable.

## 3. Navigation and visual system
Retain dark theme, lime accent, Persian RTL, mobile-first. Desktop: expandable Garmin group with four pages. Mobile bottom nav: existing dashboard/races/body/settings plus Garmin (five destinations), internal Garmin tabs for four pages. No planner. Proposed routes, adapt to repo conventions:
- /dashboard: main overview
- /garmin/health: سلامت روزانه
- /garmin/recovery?tab=sleep|hrv: خواب و ریکاوری
- /garmin/fitness: آمادگی جسمانی
- /garmin/activities: تمام فعالیت‌های ورزشی
- /garmin/activities/[id]: جزئیات فعالیت, independent page not modal
- /settings: Garmin connection section; athlete only
Each metric has Persian title, English technical label smaller, one short Persian description, actual unit next to value, provenance and timestamp as relevant. Implement central typed metric registry (stable key, localized name/description, unit, category, source mapping, chart, aggregation rule, applicability, format). Unknown field stored unchanged and shown in expandable details as original name/value, marked «توضیح فارسی تعریف نشده» if unmapped; don't fabricate translation or semantics. Provide info tooltip/touch-accessible explanatory text. Use semantic labels, keyboard navigation, focus, contrast, responsive cards, touch targets, Persian date display with Gregorian date-only source preserved, Tehran app display timezone, explicit original local date/offset when travelling. Numeric labels/units and English text LTR within RTL UI. No horizontal overflow; large tables may scroll in their own container. Do not use fake numbers in actual pages. Distinguish loading, unavailable, no recorded data, incomplete day, stale sync, error, and disconnected; true zero distinct from null. Chart gaps for missing samples; no fake lines or stale values labelled today. Tooltips show exact timestamp/value, legends and units; accessible table alternative. Color not sole status signal.
Design tokens: heart red; sleep blue/purple; HRV green; energy orange; running blue, cycling amber, swimming cyan, strength purple; keep existing accent. Use existing UI components where possible, not a full app rewrite.

## 4. Daily health — required metric registry seed
Header date picker and day/week/month/year/custom filters. Daily energy cards + donut of active/resting, steps card, four HR cards + timeline, stress/respiration section and stacked stress duration. Longer ranges: stacked daily calorie bars, steps bars, HR/RHR/stress/respiration trend lines, stacked durations. Weekly/monthly/yearly totals for additive data; averages of comparable valid daily values clearly labelled (do not claim weighted sample mean if not computed); min/max over valid samples or daily extrema. Show coverage count and partial day. Calendar ranges Saturday-Friday and Tehran display; preserve Garmin local dates, never silently remap overnight or travel data. Do not add activity calories to daily active calories.
| English | Persian label | Persian UX description | Unit |
|---|---|---|---|
| Total Calories | کل کالری مصرفی | مجموع انرژی مصرف‌شده بدن در روز | kcal |
| Active Calories | کالری فعالیت | انرژی مصرف‌شده بر اثر تحرک و فعالیت | kcal |
| Resting Calories | کالری استراحت | انرژی تخمینی عملکرد پایه بدن و تحرک سبک | kcal |
| Steps | تعداد قدم‌ها | تعداد قدم‌های ثبت‌شده توسط ساعت | count |
| Resting Heart Rate | ضربان قلب استراحت | ضربان قلب تخمینی بدن در حالت استراحت | bpm |
| Average Heart Rate | میانگین ضربان قلب | میانگین ضربان در بازه اندازه‌گیری | bpm |
| Maximum Heart Rate | حداکثر ضربان قلب | بیشترین ضربان ثبت‌شده در بازه | bpm |
| Minimum Heart Rate | حداقل ضربان قلب | کمترین ضربان ثبت‌شده در بازه | bpm |
| Heart Rate Timeline | روند ضربان قلب | تغییرات ضربان قلب در ساعات شبانه‌روز | bpm/time |
| Average Stress | میانگین استرس | میانگین فشار فیزیولوژیکی تخمینی بدن | 0–100 |
| Stress Duration | مدت استرس | مدت حضور در سطوح مختلف استرس | seconds |
| Respiration Rate | نرخ تنفس | تعداد تنفس در هر دقیقه | brpm |
Stress distribution: rest/low/medium/high/unmeasured based on documented Garmin semantics; verify boundary treatment (commonly 0–25, 26–50, 51–75, 76–100). Do not treat activity/unmeasured sentinel as zero. Use official duration fields if supplied; keep raw stress/respiration samples if provided by selected sources. Do not extrapolate unsupported intervals.

## 5. Sleep and HRV
Two tabs. Sleep page: score card, actual sleep duration, start/end, hypnogram of actual stage intervals, duration bars per stage, extra metrics, trends over selected range. Nights crossing midnight and naps must not be double counted; anchor to provider sleep date and stable ID. Overlap and corrections handled using official identifiers. All sleep fields actually returned are stored, not just below.
| English | Persian label | Persian description | Unit |
|---|---|---|---|
| Sleep Score | امتیاز خواب | ارزیابی کلی کیفیت خواب توسط گارمین | /100 |
| Sleep Quality | کیفیت خواب | طبقه‌بندی کیفی خواب توسط گارمین | category |
| Total Sleep Duration | مدت خواب واقعی | مجموع زمانی که در خواب بوده‌ای | seconds |
| Sleep Start Time | شروع خواب | زمان آغاز دوره خواب | datetime |
| Sleep End Time | پایان خواب | زمان پایان دوره خواب | datetime |
| Deep Sleep | خواب عمیق | مدت مرحله مرتبط با بازیابی جسمانی | seconds |
| Light Sleep | خواب سبک | مدت مرحله سبک و گذار خواب | seconds |
| REM Sleep | خواب REM | مدت مرحله مرتبط با پردازش حافظه و یادگیری | seconds |
| Awake Time | مدت بیداری | زمان بیداری در بازه خواب | seconds |
| Sleep Stages Timeline | نمودار مراحل خواب | توالی زمانی مراحل مختلف خواب | intervals |
| Sleep Heart Rate | ضربان هنگام خواب | ضربان قلب ثبت‌شده در خواب | bpm |
| Sleep Respiration | تنفس هنگام خواب | تعداد تنفس در دقیقه در طول خواب | brpm |
| Sleep SpO2 | اکسیژن خون خواب | اشباع تخمینی اکسیژن خون هنگام خواب | % |
| Sleep Stress | استرس خواب | فشار فیزیولوژیکی تخمینی هنگام خواب | 0–100 |
| Restlessness | بی‌قراری خواب | میزان تحرک و بی‌قراری هنگام خواب | source unit |
| Breathing Variations | تغییرات تنفس | تغییر الگوی تنفس در طول خواب | source unit |
| Naps | چرت روزانه | زمان و مدت چرت‌های ثبت‌شده | seconds/time |
| Sleep Score Factors | عوامل امتیاز خواب | عوامل گزارش‌شده مؤثر بر امتیاز خواب | source unit |
If additional sleep fields such as skin temperature variation or sleep coach exist in the full selected sleep response, preserve and render with verified Persian glossary; no unrelated endpoints. Sleep charts: score trend, stacked stage durations, bedtime/wake regularity, sleep HR/respiration trends. Interpret device estimates as estimates, not clinical diagnostics.
HRV tab: status card, last night value, seven-day average (approved supporting field), personal baseline low/high, trend with nightly values + rolling mean + historical baseline band when recorded, nightly timeline. Distinguish official versus app-calculated rolling mean; don't invent a baseline or infer official status. Status translated according to actual returned categories, retain raw code. Do not use HRV alone to prescribe/prohibit exercise.
| English | Persian label | Persian description | Unit |
|---|---|---|---|
| HRV Status | وضعیت HRV | وضعیت گزارش‌شده بر اساس مقایسه روند HRV با محدوده پایه شخصی | category |
| Last Night HRV | HRV شب گذشته | میانگین تغییرپذیری فاصله ضربان‌ها در خواب شب گذشته | ms |
| HRV Baseline | محدوده پایه HRV | محدوده معمول شخصی بر اساس سابقه HRV | ms low/high |
| HRV Timeline | روند شبانه HRV | تغییرات HRV در طول خواب | ms/time |
| 7-Day Average HRV | میانگین هفت‌روزه HRV | میانگین مقادیر شبانه در هفت روز اخیر | ms |

## 6. Fitness
Three independent metric cards: latest actual observation, observation date, change vs prior comparable period, trend with real observation points (no synthetic daily measurement). Default 6-month view with period picker. If not available, show reason/unknown, not zero. Separate running/cycling VO2. Cycling estimate may need compatible power and HR data. LTHR explicitly documented source required.
| English | Persian label | Persian description | Unit |
|---|---|---|---|
| Running VO2 Max | ظرفیت هوازی دویدن | حداکثر مصرف تخمینی اکسیژن نسبت به وزن در دویدن | ml/kg/min |
| Cycling VO2 Max | ظرفیت هوازی دوچرخه | حداکثر مصرف تخمینی اکسیژن نسبت به وزن در دوچرخه‌سواری | ml/kg/min |
| Lactate Threshold HR | ضربان آستانه لاکتات | ضربان متناظر با شدت آستانه لاکتات تخمینی | bpm |

## 7. Activities: all sports and full details
### List and detail
Read all activity types, not only running/swimming/cycling/strength. Provider catalog + original type/subtype key/ID/parent hierarchy, unknown/custom types supported with generic renderer. Fetch catalog and preserve unknown codes, no restrictive enum in DB. UI groups (not exhaustive or authoritative): running (road/treadmill/track/trail/ultra); cycling (road/MTB/indoor/gravel/e-bike); swimming (pool/open-water); multisport/triathlon/swimrun; gym/strength/HIIT/cardio/yoga/Pilates/jump rope; outdoor/walking/hiking/climbing/golf; winter/ski/snowboard/skate; water/paddle/rowing/kayak/surf/SUP; diving/snorkel/apnea; team sports; racket sports; motorsports; other/breathwork/meditation/gaming/custom. Future activity types MUST be ingestible/displayable without migration or new renderer.
List: filter by date and provider type/subtype/group (including other), pagination, newest first, name, local date/time, appropriate icon, duration and type-dependent summary (pace/distance/sets etc.), aggregate session count/duration/calories over full filtered result, not page only. Multi-sport parent counted once and aggregates must not also sum its child totals; nested sessions and transitions remain independently viewable. Distinguish indoor activity with absent GPS/distance from true zero.
Detail: 5 tabs or responsive equivalent: خلاصه، نمودارها، دورها و ست‌ها، شدت تمرین، اطلاعات کامل. Map only with actual GPS, protect privacy (private/local visualization default); show timestamp series (HR, speed, pace, power, altitude, cadence, temperature, etc. when present), splits/laps/intervals, swim lengths, sets/reps/rest, events, intensity/zone distribution with historical zone boundaries if available. Full searchable/expandable normalized and original fields, authorized original FIT download when permitted. Conditional tabs and cards per actual data; generic detail must render scalar, enum, timestamps, arrays/time-series, nested fields and raw JSON fallback safely. No empty irrelevant panels. FIT decoding must preserve original binary even when unsupported message/field, malformed or parser version changes; persist parser version and status. Reprocessing without another API request. Never assume every Garmin metric appears in Personal API/FIT.

### Glossary: common activity fields
| Metric | Persian title — short explanation |
|---|---|
| Activity Name | نام فعالیت — نام جلسه ثبت‌شده |
| Activity Type / Subtype | نوع / زیرنوع ورزش — دسته اصلی و شیوه انجام فعالیت |
| Start Date & Time | شروع فعالیت — زمان آغاز جلسه |
| Duration / Timer Time | مدت تمرین — زمان ثبت‌شده فعالیت طبق تعریف منبع |
| Moving Time | زمان حرکت — مدت حرکت واقعی ورزشکار |
| Elapsed Time | زمان سپری‌شده — کل زمان شامل توقف‌ها |
| Distance | مسافت — طول مسیر یا مسافت ثبت‌شده |
| Calories | کالری تمرین — انرژی تخمینی مصرف‌شده در جلسه |
| Average / Maximum / Minimum HR | میانگین / حداکثر / حداقل ضربان — مقدار آماری ضربان در جلسه |
| HR Timeline | روند ضربان — ضربان ثبت‌شده در طول جلسه |
| Heart Rate Zones | زون ضربان — مدت حضور در هر محدوده شدت |
| Aerobic Training Effect | اثر هوازی — اثر تخمینی تمرین بر سازگاری هوازی |
| Anaerobic Training Effect | اثر بی‌هوازی — اثر تخمینی تمرین بر سازگاری بی‌هوازی |
| Training Load | بار تمرین — فشار فیزیولوژیکی تخمینی جلسه |
| Primary Training Benefit | فایده اصلی تمرین — نوع سازگاری گزارش‌شده |
| Elevation / Gain / Loss | ارتفاع / صعود / نزول — ارتفاع و مجموع تغییرات مثبت و منفی |
| Temperature | دما — دمای ثبت‌شده سنسور در فعالیت |
| Estimated Sweat Loss | تعریق تخمینی — مقدار تخمینی مایع ازدست‌رفته |
| Perceived Effort | سختی ادراک‌شده — شدت تمرین از دید ورزشکار |
| Self Evaluation | ارزیابی شخصی — احساس گزارش‌شده نسبت به جلسه |
| GPS Track | مسیر GPS — نقاط جغرافیایی ثبت‌شده |
| Lap / Split / Interval | دور / بخش — عملکرد تفکیکی قسمت‌های تمرین |
| Event | رویداد — ثبت شروع، توقف، ادامه یا سایر رخدادها |

### Glossary: running
| Metric | Persian title — short explanation |
|---|---|
| Average / Best Pace | پیس متوسط / بهترین — زمان طی هر کیلومتر طبق تعریف منبع |
| Average / Max Speed | سرعت متوسط / بیشینه — سرعت حرکت در جلسه |
| Average / Max Cadence | کادنس متوسط / بیشینه — تعداد گام در دقیقه |
| Stride Length | طول گام — طول متوسط هر گام |
| Vertical Oscillation | نوسان عمودی — میزان حرکت عمودی بدن |
| Vertical Ratio | نسبت عمودی — نسبت نوسان عمودی به طول گام |
| Ground Contact Time | زمان تماس زمین — مدت تماس پا با زمین |
| Ground Contact Balance | تعادل تماس زمین — نسبت زمان تماس پای چپ و راست |
| Average / Max Running Power | توان دویدن — توان تخمینی متوسط یا بیشینه |
| Power Zones | زون توان — مدت حضور در محدوده‌های توان |
| Grade Adjusted Pace | پیس تعدیل‌شده با شیب — پیس معادل با لحاظ شیب |
| Performance Condition | وضعیت عملکرد — عملکرد لحظه‌ای نسبت به آمادگی معمول |
| Stamina | استقامت باقی‌مانده — ظرفیت استقامتی تخمینی |
| Step Speed Loss | افت سرعت گام — کاهش سرعت در اثر تماس پا با زمین |
| Split Pace | پیس بخش‌ها — زمان طی واحد مسافت در هر بخش |
Charts: pace/speed, HR, power, cadence, elevation, running dynamics when present; lap table.

### Glossary: cycling
| Metric | Persian title — short explanation |
|---|---|
| Average / Max Speed | سرعت متوسط / بیشینه — سرعت رکاب‌زدن در جلسه |
| Average / Max Cadence | کادنس — تعداد دور پدال در دقیقه |
| Average / Max Power | توان متوسط / بیشینه — توان مکانیکی رکاب‌زدن |
| Normalized Power (NP) | توان نرمال‌شده — توان معادل با لحاظ نوسانات شدت |
| Intensity Factor (IF) | ضریب شدت — نسبت توان نرمال‌شده به FTP |
| Training Stress Score (TSS) | امتیاز فشار تمرین — بار تمرین مبتنی بر شدت و مدت |
| Total Work | کار مکانیکی — مجموع انرژی مکانیکی رکاب‌زدن |
| Power Zones | زون توان — مدت حضور در محدوده‌های توان |
| Left/Right Balance | تعادل توان — سهم پای چپ و راست |
| Pedal Smoothness | یکنواختی پدال — میزان یکنواختی اعمال نیرو |
| Torque Effectiveness | اثربخشی گشتاور — نسبت گشتاور مؤثر به کل اعمال‌شده |
| Power Curve | منحنی توان — بیشینه میانگین توان در مدت‌های مختلف |
| Seated / Standing Time | زمان نشسته / ایستاده — مدت رکاب‌زدن در هر وضعیت |
Charts: speed, cadence, power, HR, elevation; only show sensor-dependent values if recorded. Do not calculate NP/IF/TSS from insufficient data or current FTP in place of historical FTP.

### Glossary: swimming
| Metric | Persian title — short explanation |
|---|---|
| Pool Length | طول استخر — طول یک مسیر استخر |
| Number of Lengths | تعداد طول‌ها — شمار طول‌های شناشده |
| Average / Best Pace | پیس متوسط / بهترین — زمان شنا به ازای ۱۰۰ متر |
| Stroke Count | تعداد حرکات دست — شمار حرکات ثبت‌شده |
| Stroke Rate | نرخ دست‌زدن — تعداد حرکات دست در دقیقه |
| Average Strokes per Length | میانگین حرکت دست در طول — تعداد متوسط حرکات در یک طول |
| Distance per Stroke | مسافت هر حرکت — مسافت طی‌شده به ازای هر حرکت دست |
| Stroke Type | نوع شنا — سبک ثبت‌شده شنا |
| SWOLF | امتیاز کارایی شنا — مجموع زمان و تعداد حرکات در یک طول استخر طبق تعریف منبع |
| Rest Duration | استراحت — زمان توقف بین بخش‌ها |
| Swimming Intervals | بخش‌های شنا — اطلاعات هر بخش تمرین |
| Critical Swim Speed (CSS) | سرعت آستانه شنا — پیس یا سرعت آستانه تخمینی |
| Open Water GPS | مسیر آب آزاد — موقعیت‌های ثبت‌شده در شنای آب آزاد |
Charts: pace, HR, SWOLF, stroke rate; interval/length table with rest. Avoid comparing SWOLF across different pool lengths without context.

### Glossary: strength and other activities
| Metric | Persian title — short explanation |
|---|---|
| Exercise Name | نام حرکت — حرکت ثبت‌شده |
| Muscle Groups | گروه عضلانی — عضلات هدف در صورت تعریف معتبر |
| Sets | ست‌ها — تعداد ست‌های انجام‌شده |
| Repetitions | تکرار — تعداد تکرار هر ست |
| Weight | وزنه — وزن ثبت‌شده برای حرکت |
| Training Volume | حجم تمرین — مجموع وزنه ضربدر تکرار برای ست‌های معتبر |
| Set Duration | مدت ست — زمان اجرای هر ست |
| Rest Duration | استراحت — زمان بین ست‌ها |
| Active Training Time | زمان فعال — مجموع زمان اجرای حرکات |
| Heart Rate per Set | ضربان هر ست — ضربان ثبت‌شده در بازه ست |
| Vertical Speed | سرعت عمودی — نرخ تغییر ارتفاع |
| Rowing Stroke Rate / Distance | نرخ / مسافت پارو — تعداد پارو در دقیقه / مسافت هر پارو |
| Runs / Descent | مسیرهای اسکی / نزول — تعداد مسیرها و ارتفاع نزول |
| Max Depth / Dive Time / Water Temperature | بیشینه عمق / مدت غواصی / دمای آب — مقادیر ثبت‌شده غواصی |
| Golf Score / Strokes | امتیاز / ضربات گلف — نتیجه و تعداد ضربات |
| Rounds / Work Time / Rest Time | دورها / زمان فعالیت / استراحت — اجزای HIIT |
| Pose Duration | مدت وضعیت — زمان حفظ هر وضعیت یوگا در صورت ثبت |
| Stress Change | تغییر استرس — اختلاف مقادیر معتبر استرس در تمرین |
| Transition Time | زمان انتقال — مدت جابه‌جایی بین رشته‌های چندورزشی |
Strength detail: expandable exercise groups, sets table with reps/weight/duration/rest; preserve chronological original order separately. Unknown metrics of any sport must remain available. Multisport: parent summary plus ordered child sessions and transitions, independent full details for each; verify Garmin parent/child IDs, FIT session indexes and hierarchy. Never invent legs from distance heuristics. Generic renderer for other types uses actual fields with appropriate visualizations, including specialized depth profile, climb/elevation, rowing strokes, etc. when present.

## 8. Overview and settings
Dashboard: preserve race countdown first; six linked cards for sleep score, last-night HRV, resting HR, average stress, total calories and steps; show most recent activity with relevant summary. Date labels clearly distinguish last night from today. Sync timestamp/status per category when needed. Coach sees no Garmin widgets by default; race/body/settings unchanged.
Settings Garmin section (athlete/operator only): connection configured/validated, last successful sync, freshness by dataset, auto sync status/interval, oldest/newest coverage, manual sync button, resume/backfill/retry actions, sanitized job history with inserted/updated/unchanged/failed counts and actionable errors. Secret configuration instructions and rotation, disable/re-enable; never show existing API key or tokens. Manual sync enqueues work rather than long browser request; prevent duplicate in-flight jobs. No fictional connected state.
Default sync proposal 60 min, overlap proposal 7 days; both configurable and subject to documented limits. Backfill all available history, respecting retention/terms and date limits, no invented history start or infinite scan. Periodically reconcile edited older activities via bounded sweep/manual refresh; deletion only when provider offers reliable evidence, never from one missing/partial page. Display removed source record appropriately, follow owner/terms for archival.

## 9. Technical design: storage and integrity
Prefer existing TS runtime and Postgres/Prisma, no unnecessary microservices or separate DB. Use forward-only additive migrations (do not rewrite historical migrations, do not reset existing DB). Verify phase-1 removal migration applied before real sync; preserve races/body/auth. Exact schema can be adjusted based on source evidence; table names below illustrative but invariants mandatory.
Three layers:
1. Raw archive: complete source JSON for selected datasets including unknown fields, exact source response bytes where required plus JSONB for query; account ID, endpoint/dataset, stable logical key/request range, source identity/version, fetched_at, hash, parser version. Archive original FIT bytes in PostgreSQL bytea, metadata and SHA-256, with account-scoped links. No duplicate byte content; use hash on actual bytes and stable canonical JSON semantic hash for content, not retrieval timestamp. Preserve distinct source revisions with provenance and document canonicalization, preserve large identifiers without JS integer precision loss. No secrets in raw storage. Do not store auth/token payload.
2. Structured: typed columns for selected metrics, nullability/units explicit, JSONB extension for unknown fields, normalized time-series and activity children. Preserve original units and provenance; standard internal seconds, metres, bpm, ms, kcal, W, kg, UTC instants with source timezone/date. Don't overwrite validated values with missing/partial responses. Different source granularity remains distinct; select authoritative source rather than sum duplicates.
3. Analytics: read-only aggregates/queries or derived views, never confuse with raw source. No need for persistent aggregates until performance warrants them. All charts use actual stored data.

Candidate tables and identity invariants:
| Entity | Unique identity / relationships |
|---|---|
| garmin_connections | athlete/account stable identity; never key by display name or token; rotation keeps same identity; one configured account |
| garmin_raw_data | account + dataset + logical source key + canonical content hash; distinct revisions only |
| garmin_fit_files | SHA-256 unique content; account-scoped access link to activity/version; verify hash and file length |
| garmin_daily_health | account + provider calendar date |
| garmin_heart_rate_samples / stress_samples / respiration_samples | account + dataset/series context + stable source sample timestamp/index (preserve genuinely distinct samples) |
| garmin_sleep_sessions | account + stable provider sleep ID; otherwise documented deterministic source identity with reconciliation for edited start/end; multiple nights/naps per day supported |
| garmin_sleep_stages | sleep ID + source segment ID/order; retain start/end and stage |
| garmin_hrv_daily | account + provider date |
| garmin_hrv_samples | HRV parent + stable sample timestamp/index |
| garmin_fitness_metrics | account + metric/sport + provider observation ID or stable observation instant/date; don't manufacture daily observations |
| garmin_activity_types | provider type/subtype stable ID/key; preserve catalog hierarchy and unknown keys |
| garmin_activities | account + Garmin Activity ID stored losslessly (string/bigint); parent relation where known |
| garmin_activity_sessions / laps / sets / lengths / events / records | owning activity + source session/message identity/index; include hierarchy where needed; distinguish simultaneous samples; reconcile corrections |
| garmin_activity_metrics | activity/session + metric key + measurement context, optional JSONB |
| garmin_metric_definitions | stable namespace/key, labels, descriptions, units, format, aggregation, source and mapping version |
| garmin_sync_jobs | durable job status, attempts, timestamps, counts, errors (sanitized), idempotency key |
| garmin_sync_checkpoints | account + dataset + cursor/range identity; progress and completeness |
Enforce unique constraints/foreign keys/indexes in DB, not only application. No nullable components weakening uniqueness; use non-null normalized discriminator or suitable partial indexes. Define candidate stable key per source in capability matrix; if uncertain do not collapse distinct real observations; preserve raw archive and flag unmapped. Time-series queries indexed by account/activity/date/time; paginate/decimate chart rendering preserving extrema and gaps. Consider measured storage growth for FIT/samples; no arbitrary truncation. Avoid cascading removal of unrelated body/race/user data.
Transactional idempotent upsert with source version/freshness checks. Same logical key and unchanged payload = no new canonical row/version; changed data = update same canonical row, append distinct raw revision. Raw history and normalized rows intentionally separate; repeated identical sync creates neither duplicate history nor duplicate logical records. Three daily calorie snapshots 850, 1620, 2840 -> one current day row 2840, never sum 5350. Archive different raw versions. Late older response must not overwrite newer valid source version. Parent child updates atomic: only replace/reconcile child set when authoritative complete response, never remove valid children due to partial failure. For corrections without provider version use documented deterministic ordering/fetch generation and complete-response safeguards. FIT and JSON overlapping fields retain provenance and select one canonical value. Use transaction around archive/normalize/checkpoint or durable replayable raw staging. Crash-safe resumption and reprocessing must not duplicate records.

## 10. Sync execution
Build official server-only GarminClient, data adapters/normalizers, FIT parser boundary, durable queue/worker/CLI and query layer. Use existing deployment tools; choose simplest reliable scheduler (e.g. platform CronJob invoking a documented operator script, or existing worker) after checking Darkube support. Do not rely on Next.js in-memory setInterval or request lifetime for durable jobs. No infrastructure provisioning without owner approval. DB-backed lock/lease with expiry and fencing per account/dataset prevents overlapping manual/auto workers; use bounded transactions, do not keep DB transaction open during network I/O. Backfill in documented ranges/pages, bounded parallelism, timeouts, retry exponential jitter and retry-after, resume checkpoints only after successful commits; handle activity details separately from search pagination. Save successful raw data even if normalization fails, durable reprocess later. Support partial success by dataset; failures don't mark completed coverage. Distinguish unavailable and transient errors. Log sanitized counts/timing/range/status (no health values, routes, IDs unnecessarily). Keep test endpoints mocked by dependency injection. Readiness of base app does not require Garmin credentials or live availability; Garmin-specific readiness shown in settings. Document runtime env placeholders, job commands, deployment/migration order, backup and rollback. Ensure existing staging Docker image includes migration/worker operator tools if needed. No reset, no touching real DB in CI.

## 11. Implementation sequencing
A. Inspect AGENTS.md, current staging state, docs and actual services. Establish official API capability matrix and validate terms/security. Write plan and tests first. If live secret absent continue fixture-based implementation and mark live UAT blocked; never fake proof.
B. Add forward migrations, raw archive + identity keys, client/auth/adapters/worker/scheduler interface, backfill, sync settings and tests. Verify duplicate/partial/crash paths before UI.
C. Daily health + sleep/HRV + fitness views with registry and charts/filters; test units, coverage and null states.
D. All-activity list + dynamic detail, FIT persistence/decoding, all sport groups and fallback; multisport hierarchy; fixture-driven tests.
E. Dashboard cards, Persian RTL navigation, settings and permissions; compare with real Garmin Connect only in trusted staging after owner runs secret configuration. Review regressions and docs. Keep implementation commits logically separated. Prefer one reviewed PR to staging with phase 2 checklist, or smaller stacked PRs if necessary; no auto merge.

## 12. Acceptance criteria / required tests
- Official documented token exchange/expiration, redaction, 401 retry once, 429/5xx/network timeout handling, independent dataset failure; no key/token/actual data in repo or client.
- Initial backfill retrieves all documented available pages/date windows; no gaps caused by pagination/failed jobs; restart resumes exact committed checkpoint; late edits captured; no infinite retries.
- Repeat identical backfill and incremental sync at least twice and assert unchanged row counts/hashes in raw, structured, child tables and FIT. Same ID changed => one canonical row with updated value and one new distinct raw revision. Concurrency/manual/auto overlap and stale worker fencing test. Interrupted job replay; partial/older response cannot erase newer complete data. Same binary stored once; access isolated.
- Daily calories never double counted; correct sum/avg/min/max, coverage, true zero vs null, no fabricated daily VO2; timezone/travel, overnight sleep, Saturday-Friday boundaries, missing samples and leap days.
- Running, cycling, swimming, strength, at least one fixture from every supported UI activity group, unknown future activity code, custom types, indoor missing GPS, developer FIT fields, FIT decode failure and recovery, multisport parent + children + transitions; ensure no double-counted total/time/distance/calories or child counts. Validate original raw unknown fields survive roundtrip. Exact Garmin field mapping and unit tests; no fabricated data.
- Every known rendered metric has Persian name/English name/short Persian explanation/unit when applicable. Unknown metric fallback labelled. UI no horizontal overflow on mobile; charts accessible and filters correct; loading/error/no data states; actual dates/time; no fake values on real UI.
- Athlete access permitted; unauthenticated/unauthorized coach cannot read Garmin endpoints/actions/raw/GPS/export even with guessed IDs; revoked access immediate. Existing race/body/auth/settings roles and behavior unchanged. No /training route restored.
- Run npm ci, npm run db:generate, npm run db:migrate ONLY on isolated test DB, npm run lint, npm run typecheck, npm run build, npm run test:auth-db, node --test tests/calendar.test.mjs and existing auth/MVP HTTP tests plus new Garmin unit/integration/UI smoke tests. Adapt workflow to repo conventions. Test fresh DB and upgrade from phase-1 schema preserving non-Garmin records. No claims of passing commands not actually run. Test staging readiness and live API only with trusted runtime secret.
- Deliver changed files and commits, migration/backup/worker instructions, documented capability gaps, test results with commands, safe staging UAT checklist, and PR to staging. No automatic production changes.

## 13. Owner decisions pending / do not invent
Exact API payload fields/limits, live availability of LTHR and all advanced metrics, history start/retention, terms for archived data/coach access, confirmed scheduler on Darkube, effective sync interval and overlap, actual migration state on Darkube. Proposed route/table names and visual defaults are engineering proposals, adapt with explanation. No live credentials are supplied in this handoff. Do not ask owner to share key in chat. Do not mark integration finished solely because mock tests pass.
