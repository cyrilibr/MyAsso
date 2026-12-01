# Deployment

For local development run npm run setup, then npm run dev:all. The setup command requires local Docker and access to the npm registry. It generates a local JWT secret and demo password if .env is absent.

For production: use supported Node, npm install to generate the lock once, then npm ci with the committed lock, npm run build, and NODE_ENV=production npm start. Set MONGO_URI to a transaction-capable Atlas cluster, JWT_SECRET to a secret of at least 32 characters, APP_ORIGIN to the exact HTTPS origin, PORT as required. Put Express behind an HTTPS reverse proxy or managed HTTPS hosting; do not expose an unauthenticated MongoDB port. The built SPA is served by Express after API routes.

Configure Atlas IP access and a least-privilege database user. Confirm startup message "Connected to MongoDB : <database>" and /api/health. No Atlas cluster, production deployment, external paid infrastructure or DNS was configured in this editing session.
