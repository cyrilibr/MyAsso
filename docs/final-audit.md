# Delivery audit (source-level, not a release certification)

Main of cyrilibr/MyAsso only. Parent hugobrg444/MyAsso was not modified. Original main 016221b. Stabilization c62e163, database/auth 75fac7d, recruitment 656592d, frontend ddd2981, setup 3548978, docs 9ee6740, traceability 61f8dbe, concurrency tests 9e8bc86. Owner changed the delivery target to fork main; commits are fast-forward guarded, no force push and no upstream PR. Original main and merged SCRUM-10/13 history are preserved. Divergent DEVOPS-1/2 behavior was recovered and replaced with persistent equivalents rather than merged blindly.

The actual SRS contains 57 FR, 15 BR, 18 NFR, 18 UC and 15 AC (123 identifiers). Source-level implementation exists for the principal workflows; detailed matrix distinguishes code present/partial from verification. The successful CI run verifies the tested workflows; individual acceptance verification remains partial and must not be inferred solely from coverage. Some requirements need browser, performance and accessibility evidence. Public deployment is not requested for the local presentation.

| Check | Result |
|---|---|
| Repository access and guarded main updates | Confirmed |
| Selected JS syntax parsing | Passed selected core source (not a full build) |
| Direct pure recruitment rule checks | 9/9 passed: permitted/invalid transitions, overlap/adjacency, rank permutation/duplicates, email domain/spoof, expired deadline |
| npm ci / lint / Vitest / Supertest | Passed on commit 37bbf24; 38 backend tests |
| Frontend build / component tests | Passed on commit 37bbf24; 3 frontend tests; manual browser test pending |
| Code coverage | 93.35% statements, 90.03% branches, 91.24% functions, 95.95% lines; all gates passed |
| MongoDB Atlas / local integration | Local isolated replica set tested in CI; Atlas not verified |
| GitHub Actions | [Green run 46660771550](https://github.com/cyrilibr/MyAsso/actions/runs/46660771550) on commit 37bbf24 |
| Security/dependency audit / performance | Not executed |
| Jira reports / project defense | Not verified |

Lab 3: proposed backlog/checklist only; actual Jira evidence outstanding. Lab 4: Git commits, CI config, lint/tests and quality gates present; actual green run and coverage available. Lab 5: independent JavaScript practice and REST source present. Lab 6: REST resources with deliberate lifecycle/ownership restrictions; Postman examples included. Lab 7: Mongoose, Atlas configuration, query helpers and transactions present; local integration verified in CI; Atlas evidence outstanding.

Remaining work: supply real association assets, verify local demo in a browser, connect the user's free Atlas cluster for Lab 7, collect Jira evidence, verify relevant non-functional requirements with real measurements and confirm the acceptance criteria. No public deployment is required for the local presentation. Full submission readiness is not yet certified.
