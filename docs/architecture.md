# Architecture

The SRS and SDD define two principal authenticated roles, external form tracking, six core entities and the MERN stack. The original source documents remain the authority.

```mermaid
flowchart LR
  Browser[React Vite SPA] -->|Cookie and JSON REST| Express[Express]
  Express --> Middleware[Authentication validation authorization]
  Middleware --> Controllers[HTTP controllers and routers]
  Controllers --> Services[Recruitment and auth services]
  Services --> Models[Mongoose models]
  Models --> DB[(MongoDB replica set)]
  Browser -->|External form in new tab| Forms[Google Forms]
```

The client never treats an external submission as verified. Recruiters explicitly confirm review. The API derives identity from JWT subject and database role. Shared applicant revision updates serialize transactions that alter ranks, status or bookings; association revision writes serialize new submissions with recruitment closure. Rank generations prevent temporary unique-key conflicts during reordering.

```mermaid
stateDiagram-v2
  [*] --> SUBMITTED
  SUBMITTED --> UNDER_REVIEW
  UNDER_REVIEW --> FORM_VALIDATED
  UNDER_REVIEW --> REJECTED
  FORM_VALIDATED --> INTERVIEW_PROPOSED
  INTERVIEW_PROPOSED --> INTERVIEW_SCHEDULED
  INTERVIEW_SCHEDULED --> ACCEPTED
  INTERVIEW_SCHEDULED --> WAITLISTED
  INTERVIEW_SCHEDULED --> REJECTED
  WAITLISTED --> ACCEPTED
  WAITLISTED --> REJECTED
  SUBMITTED --> WITHDRAWN
  UNDER_REVIEW --> WITHDRAWN
  FORM_VALIDATED --> WITHDRAWN
  INTERVIEW_PROPOSED --> WITHDRAWN
  INTERVIEW_SCHEDULED --> WITHDRAWN
  WAITLISTED --> WITHDRAWN
```

NOT_APPLIED is derived and is not stored. WAITLISTED is treated as non-final and rank-eligible. ACCEPTED, REJECTED and WITHDRAWN are excluded from ranks. For cancellation, the Interview becomes CANCELLED while the application retains its last recruitment milestone; the association may propose again. The normative SRS does not specify a backward application transition, so this is a documented design choice. Final decisions from INTERVIEW_SCHEDULED require a confirmed interview.

```mermaid
sequenceDiagram
  participant A as Applicant
  participant API
  participant DB
  A->>API: Confirm slot
  API->>DB: Start transaction, lock applicant
  API->>DB: Read proposed slot and overlapping confirmed interviews
  alt Overlap
    API-->>A: 409 conflict, no write
  else Available
    API->>DB: Confirm slot, update application, create notifications
    API->>DB: Commit
    API-->>A: Confirmation
  end
```
