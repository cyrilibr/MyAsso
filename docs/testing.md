# Testing

Use npm ci for installation. The root lockfile was reconstructed exactly from the actual npm-generated Git diff in the first CI run, and the blob hash matches GitHub's reported hash. It has been committed.

Run npm run lint, npm run lint:client, npm run test:client, npm run build. Start the local replica set and set MONGO_TEST_URI=mongodb://127.0.0.1:27017/myasso_test?replicaSet=rs0 before npm test -- --coverage. Integration tests use only the isolated local test database, never Atlas or real data. GitHub Actions configures the replica set automatically.

## Observed results

[Successful GitHub Actions run 46660771550](https://github.com/cyrilibr/MyAsso/actions/runs/46660771550), commit 37bbf24, 1 December 2026:
- Backend: 38 tests passed, 13 suites.
- Frontend: 3 tests passed.
- Backend and frontend ESLint: passed.
- React production build: passed.
- Coverage: statements 93.35%, branches 90.03%, functions 91.24%, lines 95.95%. All four 80% thresholds passed.
- Actual MongoDB test connection, application lifecycle, concurrent booking, rank ordering/rollback, role ownership, account/profile, catalog, dashboards, notifications and interview change tests passed.

This is evidence for the tested commit, not a guarantee of all possible requirements. The local demo startup check was added to CI afterward. Manual browser and accessibility review, full performance benchmark, Atlas connectivity, and academic evidence remain necessary.
