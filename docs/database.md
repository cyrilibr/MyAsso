# MongoDB

Six Mongoose models in src/models/index.js.

```mermaid
erDiagram
  USER ||--o| APPLICANT_PROFILE : owns
  USER ||--o| ASSOCIATION : owns
  USER ||--o{ APPLICATION : submits
  ASSOCIATION ||--o{ APPLICATION : receives
  APPLICATION ||--o| INTERVIEW : schedules
  USER ||--o{ NOTIFICATION : receives
```

Unique email, association name and slug, profile user ID, association owner, applicant/association pair, application interview and per-applicant rank generation/rank are indexed. Every service that changes applicant rankings or interviews uses a shared applicant transaction write lock. Rank generations maintain uniqueness within the active generation; the service enforces a single generation and contiguous rank set atomically. Direct database writes outside these services can break that invariant and must be avoided. This differs from a literal single-field partial unique index and requires integration/concurrency verification.

Use Atlas with MONGO_URI or the local Docker Compose replica set. Startup checks replica-set support and initializes indexes before serving. Inspect using mongosh with your private URI; show dbs, use myasso_dev, show collections, db.applications.find().limit(5). Never publish credentials or student records. Seed only targets localhost/myasso_dev or the explicitly selected Atlas myasso_demo database. It does not drop databases or overwrite a seeded account.
