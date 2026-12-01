# Implementation status

Main of the fork cyrilibr/MyAsso is the delivery target at the owner's request; upstream is untouched. Recovered ESM loading and JSON parsing from DEVOPS-2 and adapted the previously merged SCRUM-10/13 work rather than merging divergent branches.

Implemented source: six Mongoose models, MongoDB startup/readiness, authentication with hashed passwords and signed HTTP-only cookie sessions, role checks and session revocation, origin/CSRF checks, auth rate limit, public directory with filters/pagination, owner profile update, applicant profile and controlled association provisioning. The old simulated API routes and their prototype tests are replaced, not treated as verified behavior.

Outstanding: full recruitment operations, notifications, interviews, rankings, React, account anonymization, comprehensive DB-backed tests, traceability, seed, Jira evidence, performance/accessibility testing, Atlas connectivity. Dependency installation is blocked in the editing runtime, so the existing npm lock needs regeneration. No test or coverage pass has been claimed. Ranking index uses a generation per atomic reorder; application services must serialize updates on the applicant and maintain one generation.
