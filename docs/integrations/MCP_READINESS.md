# MCP readiness

V4 provides feature-level reads and existing transactional policies within the application. External access remains a separate phase. Public Garmin documentation describes access to one’s own account for personal use. The key-issuance terms applicable to this account and any explicit authorization for third-party or ChatGPT processing could not be verified from public documentation. Confirm both, including transmission and retention of derived Garmin data and existing private sharing, before allowing Garmin-backed capabilities. The enterprise program agreement does not establish permission for the Personal API. [Garmin Personal API FAQ](https://developer.garmin.com/gc-developer-program/personal/personal-faq/) · [Garmin support](https://support.garmin.com/en-SG/?faq=HfTwLfw1Gn2A7WS1GdAMH8)

```mermaid
flowchart LR
  Modules --> Services["Authorized application services"]
  Services --> Registry["Explicit capability registry"]
  Registry --> API["Integration API"]
  API --> MCP["MCP server"]
  MCP --> Client["Authorized ChatGPT client"]
```

| Candidate | Existing service | Required work |
|---|---|---|
| Activity summaries/history and volume | Activity briefing/history/training read | Typed fields without provider JSON; bounded date windows and stable paging; exclude device location and raw FIT. Garmin terms gate applies. |
| Activity detail and FIT-derived summaries | Activity-detail reader, FIT-series calculations | Review aggregate/portions allowed by terms; restrict to approved scalars. Keep original downloads, tracks and raw records owner web-only. |
| Health, recovery and sport fitness | Wellness, condition and fitness readers | Minimized metric contract with units, freshness and missingness; explicit, independently granted sensitive scopes and terms. |
| Body and competitions | Body and race services, workspace briefing | Owner opt-in and projections without free-form notes, personal identifiers or unrelated account data. |
| Planning, workouts and other excluded modules | Retired or outside scope | Exclude from registration. |

Sequence for the next implementation task:

1. Verify provider terms, platform support for the intended ChatGPT client and transport, identity flow, data retention and allowed scopes. Start with synthetic data or allowed manually entered records.
2. Design integration actor resolution with athlete binding, audience validation, expiry and immediate revocation. Keep provider secrets and Auth.js web sessions behind their existing boundaries.
3. Define a versioned registry with explicit registration per module. Each capability declares input/output schemas, allowed roles, grant scope, sensitivity, provenance and limits. Default to denied. Never register arbitrary Prisma queries or raw provider fields.
4. Implement one read-only capability and check consent, scope, redaction, cross-athlete isolation, missing values, error mapping, bounded ranges and cursor semantics before adding more. Test revocation and platform session isolation in a disposable environment.
5. Register future eligible features using the same reviewed contracts. Preserve account mutations and Garmin controls inside their existing web/operator boundaries pending separate authorization.

## V5 candidate

The owner has confirmed the existing external Sites-hosted MCP bridge and synthetic tools operate. V5 introduces the application-side API only; provider-specific live activation remains a separate explicit gate. See [AI integration](AI_INTEGRATION.md) and [validation](../security/INTEGRATION_VALIDATION.md). Do not build another MCP server.
