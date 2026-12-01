# REST API

Base URL http://localhost:3000/api. JSON; use HTTP-only session cookie and X-MyAsso-Request: 1 on writes. Standard errors: { error: true, code, message }. 400 invalid input, 401 missing/expired authentication, 403 role/origin/CSRF, 404 missing or out-of-scope resource, 409 duplicate/conflict, 429 auth limit, 503 unavailable database. No unrestricted CRUD over recruitment history.

| Method | Path | Access / purpose |
|---|---|---|
| GET | /health | Readiness |
| POST | /auth/register | Student email/password |
| POST | /auth/login | Both roles |
| GET | /auth/me | Session |
| POST | /auth/logout | Revoke session |
| GET/PATCH | /profile | Own applicant profile |
| GET | /associations | Published catalog; q, category, open, page, limit |
| GET | /associations/:id | Published detail |
| GET/PATCH | /associations/mine | Own association and recruitment |
| GET | /applications | Own applications/candidates; q,status,sort,page,limit |
| POST | /applications | Applicant; associationId, confirmed |
| GET | /applications/:id | Scoped detail |
| PATCH | /applications/:id/status | Association; status, externalVerified when applicable |
| POST | /applications/:id/withdraw | Applicant |
| PUT | /applications/preferences | Applicant; full ordered ID list |
| GET | /interviews | Scoped interviews |
| POST | /interviews/:applicationId/propose | Association; slots, changesAllowed |
| POST | /interviews/:applicationId/confirm | Applicant; slotId |
| POST | /interviews/:applicationId/change | Applicant |
| POST | /interviews/:applicationId/cancel | Applicant |
| GET | /notifications | Recipient only, paginated |
| PATCH | /notifications/:id/read | Recipient only |
| PATCH | /notifications/read-all | Recipient only |
| GET | /dashboard | Role-scoped |
| DELETE | /account | Applicant; confirmed:true |

Liveness GET /health and GET /version and /info are retained at root. Creation returns 201, deletions and read marking 204. Scope restrictions replace unsafe arbitrary DELETE/PUT on immutable business records; association accounts are created by the provisioning script.
