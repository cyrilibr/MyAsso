# Oral defense / demo

Run npm run setup once, then npm start. Open http://localhost:3000. Use Docker for the local demo or configure Atlas as described in deployment.md. Use DEMO_PASSWORD from your private .env. Student demo.student@edu.devinci.fr; association demo.robotique@example.invalid. The association names and logos come from the public Pôle directory. Accounts, recruitment and external-form URLs are fictional; no real submission is sent to any association. The demo recruiter email remains demo.robotique@example.invalid (DaVinciBot).

1. Browse published associations anonymously, search/filter, then inspect an association.
2. Register a fresh fictional @edu.devinci.fr student account; edit profile.
3. Open an association form example, return, check confirmation and submit; repeat to see duplicate rejection.
4. Apply to another open association and reorder preferences.
5. Log into the matching demo recruiter account; review its candidates, mark UNDER_REVIEW, explicitly verify the external form, mark FORM_VALIDATED.
6. Propose several future slots. Student opens the notification, chooses a slot and confirms.
7. Check both interview lists. To demonstrate conflict, propose an overlapping slot for another application; confirmation should be refused.
8. Record a valid final decision. Verify notifications, timeline and ranks.
9. Close recruitment and confirm new submissions are blocked without deleting past applications.
10. Attempt another association's private application ID while authenticated as recruiter; expect a scoped 404.
11. Explain the MERN data flow, MVC, MongoDB indexes, JWT, transaction locks, state machine, privacy, REST, Scrum and DevOps. Show actual test and CI results only.

This guide describes intended flows. They must be executed in a real running local or deployed environment before the defense.
