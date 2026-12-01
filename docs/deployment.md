# Local demonstration and Atlas

No paid hosting or public deployment is needed for the student presentation.

## Local MongoDB (recommended for the presentation)

1. Install Node.js 22.12+ and open Docker Desktop.
2. Open the MyAsso folder in VS Code and run npm run setup.
3. Run npm start and open http://localhost:3000.

Setup installs the locked dependencies, creates private local secrets if .env does not exist, starts the local MongoDB replica set, seeds the fictional accounts, and builds React. Later starts require only npm start (with Docker running).

## Atlas (Lab 7)

Create a free cluster, allow your current IP in Network Access, and create a database user limited to the demonstration database. Copy the Drivers connection URI into your local .env and include the database name myasso_demo before the query string. Do not share that URI, and do not commit .env. Keep JWT_SECRET and DEMO_PASSWORD from your existing setup.

Run npm run setup again, then npm start. When MONGO_URI starts with mongodb+srv://, setup uses Atlas instead of starting Docker. Demo seeding is permitted only with the explicit Atlas option and database name myasso_demo. It never resets an existing database. To return to the offline local demo, restore the original localhost URI in .env.

A successful connection prints Connected to MongoDB followed by the database name. /api/health must report ready. Actual Atlas connectivity is not yet verified.

If a public deployment is ever required, use HTTPS with Secure cookies and the exact HTTPS APP_ORIGIN. It is not part of the current demonstration scope.
