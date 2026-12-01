# MyAsso

Independent academic project — student association recruitment portal built with MongoDB/Mongoose, Express, React/Vite and Node.js. Applicants discover associations and track external-form applications; pre-approved association accounts manage their own recruitment.

## Quick start (local)

Requirements: Node.js 22.12+, npm, Docker with Compose. No Atlas account is required for the local demo.

```sh
npm run setup
npm run dev:all
```

Open http://localhost:5173. Setup creates a private .env if it does not exist, generates random local credentials, installs dependencies, starts the MongoDB replica set and seeds fictional data. It does not reset or erase existing data. The demo password is in your local .env (DEMO_PASSWORD). Demo student: demo.student@edu.devinci.fr. Demo recruiter: demo.robotique@example.invalid. Another student: demo.second@edu.devinci.fr. All are fictional accounts.

For Atlas, configure MONGO_URI and JWT_SECRET in .env, set APP_ORIGIN to your web origin and run npm install, then npm run dev and npm run dev:client. Atlas connectivity has not been verified.

## Scripts

- npm run lint / npm run lint:client
- npm test -- --coverage (set MONGO_TEST_URI to an isolated myasso_test replica set for database integration tests)
- npm run test:client
- npm run build
- npm start (serves the built client when client/dist exists)
- npm run seed (local development database only)
- npm run provision:association -- EMAIL NAME SLUG CATEGORY (set PROVISION_PASSWORD privately)
- node js-practice.js (Lab 5)

The initial lockfile was inherited from the professor template. It needs regeneration after adding Mongoose and the React workspace. Setup runs npm install; CI generates a candidate lock, runs npm ci and fails if the committed lock is stale. No dependency lock or passing CI result has been fabricated.

Existing DevOps liveness/version/info endpoints are retained. The demonstration error endpoint is limited to test/development. The application is an implementation increment, not a certified submission-ready release: integration, CI, frontend build and security/performance verification remain unexecuted in the editing environment.

## Documentation and verification

- [Final audit and limitations](docs/final-audit.md)
- [SRS traceability matrix](docs/requirements-traceability.md)
- [Architecture](docs/architecture.md), [API](docs/api.md), [Database](docs/database.md), [Security](docs/security.md)
- [Testing](docs/testing.md), [Deployment](docs/deployment.md), [Demo guide](docs/demo-guide.md), [Proposed Jira backlog](docs/jira-backlog.md)

Postman collection and local environment are available in postman/.
