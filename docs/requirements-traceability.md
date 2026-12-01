# SRS requirements traceability (source mapping)

57 FR + 15 BR + 18 NFR + 18 UC + 15 AC = 123 identifiers. All entries remain **unverified** by runtime acceptance execution. A named suite is authored, not passed, and may cover only part of its family. Source-present is not a claim that the requirement is complete. Controller and service paths are under src/; UI paths are under client/src/.

| ID | Requirement | Source / interface | Authored tests or gap | Source state | Runtime verification |
|---|---|---|---|---|---|
| FR-AUTH-01 | Register ESILV applicant | authService, auth controller, security middleware, User/Association; /auth; public.jsx | recruitment lifecycle, API security | Source present | Not run |
| FR-AUTH-02 | Login/logout both roles | authService, auth controller, security middleware, User/Association; /auth; public.jsx | recruitment lifecycle, API security | Source present | Not run |
| FR-AUTH-03 | Authenticated session | authService, auth controller, security middleware, User/Association; /auth; public.jsx | recruitment lifecycle, API security | Source present | Not run |
| FR-AUTH-04 | Role authorization | authService, auth controller, security middleware, User/Association; /auth; public.jsx | recruitment lifecycle, API security | Source present | Not run |
| FR-AUTH-05 | No public association signup | authService, auth controller, security middleware, User/Association; /auth; public.jsx | recruitment lifecycle, API security | Source present | Not run |
| FR-AUTH-06 | One association per account | authService, auth controller, security middleware, User/Association; /auth; public.jsx | recruitment lifecycle, API security | Source present | Not run |
| FR-PROF-01 | View/update applicant profile | associations controller, applicationService, ApplicantProfile; /profile, /applications/:id; settings.jsx | API security; profile/privacy tests pending | Source present | Not run |
| FR-PROF-02 | Declare memberships | associations controller, applicationService, ApplicantProfile; /profile, /applications/:id; settings.jsx | API security; profile/privacy tests pending | Source present | Not run |
| FR-PROF-03 | No anonymous profile | associations controller, applicationService, ApplicantProfile; /profile, /applications/:id; settings.jsx | API security; profile/privacy tests pending | Source present | Not run |
| FR-PROF-04 | Scoped candidate profile | associations controller, applicationService, ApplicantProfile; /profile, /applications/:id; settings.jsx | API security; profile/privacy tests pending | Source present | Not run |
| FR-ASSOC-01 | Published catalog | associations controller, applicationService, Association; /associations; public.jsx, settings.jsx | Catalog/filter and closure tests pending | Source present | Not run |
| FR-ASSOC-02 | Keyword search | associations controller, applicationService, Association; /associations; public.jsx, settings.jsx | Catalog/filter and closure tests pending | Source present | Not run |
| FR-ASSOC-03 | Category/recruiting filter | associations controller, applicationService, Association; /associations; public.jsx, settings.jsx | Catalog/filter and closure tests pending | Source present | Not run |
| FR-ASSOC-04 | Full association information | associations controller, applicationService, Association; /associations; public.jsx, settings.jsx | Catalog/filter and closure tests pending | Source present | Not run |
| FR-ASSOC-05 | Own profile edit | associations controller, applicationService, Association; /associations; public.jsx, settings.jsx | Catalog/filter and closure tests pending | Source present | Not run |
| FR-ASSOC-06 | Recruitment toggle and deadline | associations controller, applicationService, Association; /associations; public.jsx, settings.jsx | Catalog/filter and closure tests pending | Source present | Not run |
| FR-ASSOC-07 | Block closed/deadline submissions | associations controller, applicationService, Association; /associations; public.jsx, settings.jsx | Catalog/filter and closure tests pending | Source present | Not run |
| FR-ASSOC-08 | Persistent stored information | associations controller, applicationService, Association; /associations; public.jsx, settings.jsx | Catalog/filter and closure tests pending | Source present | Not run |
| FR-APP-01 | Open external form | applicationService, recruitment controller, Application; /applications; public.jsx, recruitment.jsx | recruitmentRules, recruitment lifecycle | Source present | Not run |
| FR-APP-02 | Explicit confirm | applicationService, recruitment controller, Application; /applications; public.jsx, recruitment.jsx | recruitmentRules, recruitment lifecycle | Source present | Not run |
| FR-APP-03 | Unique SUBMITTED application | applicationService, recruitment controller, Application; /applications; public.jsx, recruitment.jsx | recruitmentRules, recruitment lifecycle | Source present | Not run |
| FR-APP-04 | Manual verification | applicationService, recruitment controller, Application; /applications; public.jsx, recruitment.jsx | recruitmentRules, recruitment lifecycle | Source present | Not run |
| FR-APP-05 | View status/rank/date/next action/interview | applicationService, recruitment controller, Application; /applications; public.jsx, recruitment.jsx | recruitmentRules, recruitment lifecycle | Source present | Not run |
| FR-APP-06 | Timestamped status history | applicationService, recruitment controller, Application; /applications; public.jsx, recruitment.jsx | recruitmentRules, recruitment lifecycle | Source present | Not run |
| FR-APP-07 | Withdraw active application | applicationService, recruitment controller, Application; /applications; public.jsx, recruitment.jsx | recruitmentRules, recruitment lifecycle | Source present | Not run |
| FR-APP-08 | Authorized transitions | applicationService, recruitment controller, Application; /applications; public.jsx, recruitment.jsx | recruitmentRules, recruitment lifecycle | Source present | Not run |
| FR-APP-09 | Reject invalid transitions | applicationService, recruitment controller, Application; /applications; public.jsx, recruitment.jsx | recruitmentRules, recruitment lifecycle | Source present | Not run |
| FR-APP-10 | Closure preserves applications | applicationService, recruitment controller, Application; /applications; public.jsx, recruitment.jsx | recruitmentRules, recruitment lifecycle | Source present | Not run |
| FR-PREF-01 | Order eligible applications | applicationService, Application; /applications/preferences; recruitment.jsx | rules; concurrency and privacy suite | Source present | Not run |
| FR-PREF-02 | Unique ranks | applicationService, Application; /applications/preferences; recruitment.jsx | rules; concurrency and privacy suite | Source present | Not run |
| FR-PREF-03 | No ranks withdrawn/rejected | applicationService, Application; /applications/preferences; recruitment.jsx | rules; concurrency and privacy suite | Source present | Not run |
| FR-PREF-04 | Reorder controls | applicationService, Application; /applications/preferences; recruitment.jsx | rules; concurrency and privacy suite | Source present | Not run |
| FR-PREF-05 | Compact ranks | applicationService, Application; /applications/preferences; recruitment.jsx | rules; concurrency and privacy suite | Source present | Not run |
| FR-PREF-06 | Own association rank only | applicationService, Application; /applications/preferences; recruitment.jsx | rules; concurrency and privacy suite | Source present | Not run |
| FR-CAND-01 | Own candidate list | recruitment controller, applicationService; /applications; recruitment.jsx | recruitment lifecycle; privacy suite | Source present | Not run |
| FR-CAND-02 | Name/status search | recruitment controller, applicationService; /applications; recruitment.jsx | recruitment lifecycle; privacy suite | Source present | Not run |
| FR-CAND-03 | Sort | recruitment controller, applicationService; /applications; recruitment.jsx | recruitment lifecycle; privacy suite | Source present | Not run |
| FR-CAND-04 | Scoped candidate detail | recruitment controller, applicationService; /applications; recruitment.jsx | recruitment lifecycle; privacy suite | Source present | Not run |
| FR-CAND-05 | Manual form review | recruitment controller, applicationService; /applications; recruitment.jsx | recruitment lifecycle; privacy suite | Source present | Not run |
| FR-CAND-06 | Valid final decisions | recruitment controller, applicationService; /applications; recruitment.jsx | recruitment lifecycle; privacy suite | Source present | Not run |
| FR-INT-01 | Eligible proposals | interviewService, recruitment controller, Interview; /interviews; recruitment.jsx | recruitment rules, lifecycle, concurrency | Source present | Not run |
| FR-INT-02 | Multiple valid slots | interviewService, recruitment controller, Interview; /interviews; recruitment.jsx | recruitment rules, lifecycle, concurrency | Source present | Not run |
| FR-INT-03 | Notify applicant | interviewService, recruitment controller, Interview; /interviews; recruitment.jsx | recruitment rules, lifecycle, concurrency | Source present | Not run |
| FR-INT-04 | Active slots | interviewService, recruitment controller, Interview; /interviews; recruitment.jsx | recruitment rules, lifecycle, concurrency | Source present | Not run |
| FR-INT-05 | Confirm slot | interviewService, recruitment controller, Interview; /interviews; recruitment.jsx | recruitment rules, lifecycle, concurrency | Source present | Not run |
| FR-INT-06 | Reject overlaps | interviewService, recruitment controller, Interview; /interviews; recruitment.jsx | recruitment rules, lifecycle, concurrency | Source present | Not run |
| FR-INT-07 | Confirm interview and update application | interviewService, recruitment controller, Interview; /interviews; recruitment.jsx | recruitment rules, lifecycle, concurrency | Source present | Not run |
| FR-INT-08 | Confirmed interview calendar/list | interviewService, recruitment controller, Interview; /interviews; recruitment.jsx | recruitment rules, lifecycle, concurrency | Source present | Not run |
| FR-INT-09 | Change/cancel restrictions | interviewService, recruitment controller, Interview; /interviews; recruitment.jsx | recruitment rules, lifecycle, concurrency | Source present | Not run |
| FR-NOTIF-01 | Generate events | applicationService, interviewService, recruitment controller, Notification; /notifications; recruitment.jsx | Notification isolation tests pending | Source present | Not run |
| FR-NOTIF-02 | Reverse chronological list | applicationService, interviewService, recruitment controller, Notification; /notifications; recruitment.jsx | Notification isolation tests pending | Source present | Not run |
| FR-NOTIF-03 | Mark read | applicationService, interviewService, recruitment controller, Notification; /notifications; recruitment.jsx | Notification isolation tests pending | Source present | Not run |
| FR-NOTIF-04 | Recipient isolation | applicationService, interviewService, recruitment controller, Notification; /notifications; recruitment.jsx | Notification isolation tests pending | Source present | Not run |
| FR-DASH-01 | Applicant dashboard | recruitment controller; /dashboard; recruitment.jsx, ui.jsx | ui.test.jsx; dashboard integration pending | Source present | Not run |
| FR-DASH-02 | Association dashboard | recruitment controller; /dashboard; recruitment.jsx, ui.jsx | ui.test.jsx; dashboard integration pending | Source present | Not run |
| FR-DASH-03 | Operational metrics | recruitment controller; /dashboard; recruitment.jsx, ui.jsx | ui.test.jsx; dashboard integration pending | Source present | Not run |
| FR-DASH-04 | Consistent labels | recruitment controller; /dashboard; recruitment.jsx, ui.jsx | ui.test.jsx; dashboard integration pending | Source present | Not run |
| BR-01 | Applicant-only creation | applicationService | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-02 | One pair | models; applicationService | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-03 | Explicit external submission | applicationService | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-04 | Active unique ranks | applicationService; models | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-05 | Compaction | applicationService | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-06 | Association-only status updates | recruitment controller | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-07 | Post-validation interviews | interviewService | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-08 | Overlap rejected | interviewService | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-09 | Own association scope | association/application services | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-10 | Preference privacy | applicationView | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-11 | Membership privacy | profile/candidate scopes | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-12 | Recruitment closure | applicationService | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-13 | NOT_APPLIED derived | recruitmentRules | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-14 | State machine | recruitmentRules | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| BR-15 | Controlled provisioning | scripts/provision-association.js | Rules/lifecycle tests; full negative suite pending | Source present | Not run |
| NFR-PERF-01 | 95% ordinary authenticated requests under 2s/100 sessions | scripts/performance.js | Benchmark/security/browser/negative tests as applicable | Partial smoke load only | Not run |
| NFR-PERF-02 | Catalog under 2s/200 associations | scripts/performance.js | Benchmark/security/browser/negative tests as applicable | Partial; dataset benchmark missing | Not run |
| NFR-SEC-01 | HTTPS in production | docs/deployment.md | Benchmark/security/browser/negative tests as applicable | Deployment not configured | Not run |
| NFR-SEC-02 | Adaptive salted password hash | authService.js | Benchmark/security/browser/negative tests as applicable | Source present | Not run |
| NFR-SEC-03 | Server role and ownership | middleware/security.js; services | Benchmark/security/browser/negative tests as applicable | Source present | Not run |
| NFR-SEC-04 | Server-side validation | utils/http.js; controllers | Benchmark/security/browser/negative tests as applicable | Source present | Not run |
| NFR-PRIV-01 | Anonymous privacy | controllers; middleware | Benchmark/security/browser/negative tests as applicable | Source present | Not run |
| NFR-PRIV-02 | Candidate data scope | applicationService.js | Benchmark/security/browser/negative tests as applicable | Source present | Not run |
| NFR-USA-01 | Persistent applicant navigation | client/src/main.jsx | Benchmark/security/browser/negative tests as applicable | Source present | Not run |
| NFR-USA-02 | Status and next action | client/src/ui.jsx | Benchmark/security/browser/negative tests as applicable | Source present | Not run |
| NFR-ACC-01 | Keyboard, labels, WCAG practices | client/src | Benchmark/security/browser/negative tests as applicable | Partial; audit missing | Not run |
| NFR-COMP-01 | Browser compatibility | client/src | Benchmark/security/browser/negative tests as applicable | Not measured | Not run |
| NFR-AVAIL-01 | 99% availability target | docs/deployment.md | Benchmark/security/browser/negative tests as applicable | Not deployed | Not run |
| NFR-MAINT-01 | Modular backend | src | Benchmark/security/browser/negative tests as applicable | Source present | Not run |
| NFR-MAINT-02 | Independently testable protected functions | test | Benchmark/security/browser/negative tests as applicable | Partial coverage | Not run |
| NFR-SCAL-01 | 5000 applications | models; pagination | Benchmark/security/browser/negative tests as applicable | Partial; benchmark missing | Not run |
| NFR-REL-01 | Atomic updates | services; db | Benchmark/security/browser/negative tests as applicable | Source present | Not run |
| NFR-ERR-01 | Stable safe errors | utils/errorHandler.js | Benchmark/security/browser/negative tests as applicable | Source present | Not run |
| UC01 | Applicant register/log in | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC02 | Browse catalog | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC03 | View detail | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC04 | Open form | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC05 | Confirm submission | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC06 | View applications | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC07 | Rank applications | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC08 | Update applicant profile | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC09 | Association login | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC10 | Edit association | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC11 | View candidates | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC12 | Review applicant | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC13 | Validate form stage | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC14 | Propose interview | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC15 | Confirm interview | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC16 | Record final decision | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC17 | Association dashboard | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| UC18 | Notifications | client/src; corresponding /api resources | Complete end-to-end scenario pending | Source present | Not run |
| AC-01 | Authentication eligibility | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Source present | Not run |
| AC-02 | Role/profile privacy | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Source present | Not run |
| AC-03 | Association catalog/settings | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Source present | Not run |
| AC-04 | External confirmation and uniqueness | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Source present | Not run |
| AC-05 | Status workflow | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Source present | Not run |
| AC-06 | Preference order/compaction | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Source present | Not run |
| AC-07 | Ranking privacy | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Source present | Not run |
| AC-08 | Manual verification and final decision | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Source present | Not run |
| AC-09 | Interview proposal | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Source present | Not run |
| AC-10 | Overlap/confirmation | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Source present | Not run |
| AC-11 | Notification isolation | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Source present | Not run |
| AC-12 | Performance | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Partial / evidence missing | Not run |
| AC-13 | Security | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Partial / evidence missing | Not run |
| AC-14 | Accessibility and browsers | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Partial / evidence missing | Not run |
| AC-15 | Atomic failure rollback | Corresponding FR/BR/NFR modules above | Full acceptance test pending | Partial / evidence missing | Not run |
