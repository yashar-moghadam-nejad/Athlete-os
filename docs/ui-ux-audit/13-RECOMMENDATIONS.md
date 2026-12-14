# Recommended implementation sequence

| Order | Scope | Acceptance and expected benefit |
|---|---|---|
| 1 | Dashboard first screen and swim rest semantics | Latest workout visible and one tap away at 360/390/430. Recorded active and idle pool lengths have distinct written labels, times and missingness. Reclaims frequent mobile access and clarifies workout structure. |
| 2 | Activity detail and exact type labels | Prioritize a small set of relevant metrics and a clear next action per sport. Retain all secondary data. Make treadmill sources explainable where available, and keep original provider keys/authorized FIT. Verify missing zone state and readable laps table. |
| 3 | History restoration and dates | Preserve type, date filter, result page and selected card when returning. Localize the ordinary date surfaces, explicitly handle optional Body report calendar, and preserve original source. |
| 4 | Body entry recovery, color and accessibility | Let an athlete review/save the required-only path while retaining optional steps. Vet health icon differentiation and device comparison with the athlete/coach. Test assisted and one-hand navigation on real devices, including offline on Safari. |

Compare every future change against the scorecard and use the exact [redesign requirements](14-REDESIGN-REQUIREMENTS.md). Validate the chosen layout alternatives with the athlete before adding colors or new navigation surfaces. Priority questions are which recovery signals matter first in the morning, whether today's latest workout should always be directly visible, which technical metrics the coach consults first for each sport, and what the Viewer needs to understand without guidance.
