# Simple student architecture

MyAsso uses one React frontend, one Express server and one MongoDB database. No microservices, no cloud deployment requirement, no separate notification service. The frontend calls JSON endpoints; controllers validate HTTP requests; services perform the recruitment steps; Mongoose saves records.

Keep the six entities, basic CRUD, login, published catalog, application statuses, ordering, interviews and notifications required by the SRS. Transactions are necessary only for operations that update several records together. The applicant revision is a simple shared database write so simultaneous interview requests cannot both succeed. Rank generation is a unique group identifier for each new ranking, avoiding duplicate key errors when swapping ranks. These two mechanisms are explained in docs/database.md; do not remove them just to shorten the source.

For the defense, use the compiled app at localhost:3000. Docker is only for a local MongoDB replica set; Atlas is the Lab 7 alternative. No paid hosting is needed.

The first successful CI run is recorded in testing.md. For normal use, run npm run setup once, then npm start. React and Express are served together on port 3000. No second terminal is needed for the presentation.
