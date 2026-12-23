# Security Specification — Meadowbook Workshop

## 1. Data Invariants
1. **Strict Ownership**: A `notebooks/{studentId}` document can only be created or updated by the verified authenticated user whose `request.auth.uid == studentId` and `incoming().studentId == request.auth.uid`.
2. **PII Isolation**: Both `notebooks` and `speechSubmissions` contain student emails (`studentEmail`). Reads (`get` and `list`) are strictly scoped to the owning student (`resource.data.studentId == request.auth.uid`) or verified teacher accounts (`vidhigrover11@gmail.com` or `vgrover@kiitis.ac.in` with `email_verified == true`).
3. **No Self-Review / State Integrity**: Students may only create `speechSubmissions` with `status == 'submitted'` and `teacherNote == ''`. Students cannot update or delete a submission after sending. Only verified teacher accounts may transition `status` to `'reviewed'` and write `teacherNote`.
4. **Immutable Audit Fields & Server Timestamps**: `studentId`, `submissionId`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Strict Size & Array Bounds**: Every string field enforces exact `maxLength` bounds from `firebase-blueprint.json`, IDs enforce `^[a-zA-Z0-9_\-]+$`, `hooksUsed.size() <= 3`, and `sentToEmails.size() <= 2`.

## 2. The "Dirty Dozen" Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated read** of `/notebooks/user_1`.
2. **Cross-student PII read**: Student B attempts `get` on `/notebooks/student_A`.
3. **Blanket list scrape**: Student B attempts unfiltered `list` on `/speechSubmissions`.
4. **Spoofed owner create**: Student B creates `/notebooks/student_B` with `studentId: "student_A"`.
5. **Shadow field injection**: Student A creates `/notebooks/student_A` with extra key `isTeacher: true`.
6. **Email spoofing**: Unverified user (`email_verified: false`) with email `vidhigrover11@gmail.com` tries to list all submissions.
7. **Oversized string poisoning**: Student A writes 2,000-character `hookAlliteration` (limit 500).
8. **ID poisoning**: Student A writes to `/speechSubmissions/bad id with spaces!!!`.
9. **Client timestamp forgery**: Student A sets `createdAt` to a client timestamp instead of `request.time`.
10. **Self-review escalation**: Student A creates a submission with `status: "reviewed"` and `teacherNote: "A+"`.
11. **Student tampering after submit**: Student A tries to update their own `speechSubmissions/{id}` after submission.
12. **Array flooding**: Student A creates a submission with 15 items in `hooksUsed` (limit 3) or 5 items in `sentToEmails` (limit 2).
