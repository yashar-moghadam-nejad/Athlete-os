# Audit methodology

Use scripted task walkthroughs with synthetic retrieval and mutations, Nielsen heuristic review, mobile and desktop layout inspection, metric discoverability tracing, RTL and calendar boundary checks, role walkthroughs, WCAG 2.2 AA checks, and an external pattern benchmark. Each scenario counts once in product weighting. D03 and D04 contribute to Dashboard because their case centers on the Today briefing and its first-screen action. Other D scenarios contribute to General UX. The product weights are 30/30/15/10/10/5 for health, activities, body, Dashboard, General UX and roles. Device weights are mobile 80% and desktop 20%; three mobile sizes and two desktop sizes receive equal weight within their family when scored.

| Criteria | Weight |
|---|---:|
| Task success | 25% |
| Task efficiency | 15% |
| Interaction count | 10% |
| Cognitive load | 20% |
| Visual hierarchy | 10% |
| Information completeness | 10% |
| Error prevention and feedback | 5% |
| Accessibility | 5% |

Per criterion use 0 fails, 1 major friction, 2 partial, 3 meets target and 4 exceeds. On a given device, compute `25 × sum(weight × rating) / sum(observed applicable weight)` where weights share one unit. Show observed weight and evidence beside scores. Blank ratings are excluded and reduce coverage. Take the average across the applicable scenarios within each product area. Report a provisional evidence-normalized result when browser evidence is partial. Bands are at least 90 excellent, 80 good, 70 acceptable, 60 needs improvement, below 60 poor. No automatic 100 follows from a PASS and no automatic 0 follows from a FAIL. Browser latency, coordinates, scroll offsets, computed styles and clicks are machine measurements. The 10-second recovery comprehension, 15-second history search, one-handed reach and reader comprehension require human validation.

PASS requires successful execution and every scoped target. FAIL requires executed evidence of a breached target. PARTIAL records a tested subset or mixed outcome, BLOCKED records a concrete prerequisite failure, NOT TESTED records unexecuted scope, and NOT APPLICABLE requires an explicit reason. A missing provider field remains missing. Record literal zero independently. A screenshot is labeled by route, role, fixture, viewport, scenarios and commit.

Evidence categories are verified browser observation, automated measurement, static source, user report, expert judgment, hypothesis and human validation required. Confidence and impact severity are independent. Assess Nielsen’s visibility, familiar language, user control, consistency, error prevention, recognition, efficiency, minimalist hierarchy, recovery and help. Deduplicate observations with the same verified cause. Use [WCAG 2.2](https://www.w3.org/TR/wcag/) for accessibility requirements.
