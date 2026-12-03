# Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Data Invariants
1. **Admin Authority**: Only verified `sumayoh179@gmail.com` or UIDs explicitly listed in `/admins/{uid}` have admin rights. Users cannot self-assign admin status or lift their own `isSuspended` flag.
2. **PII Isolation**: User email, phone, and WhatsApp are stored strictly in `/users/{userId}/private/contact`, readable/writable only by `userId` or `isAdmin()`.
3. **CV Confidentiality**: `/cvs/{seekerId}` is never listable and is readable only by `seekerId`, `isAdmin()`, or an employer holding a valid `/cvGrants/{employerId}_{seekerId}` grant tied to an existing job owned by `employerId`.
4. **Employer Verification Integrity**: Employers can create `/companies/{employerId}` only with `verified == false`, and cannot update `verified`. Only `isAdmin()` can set `verified == true`.
5. **Job Moderation & Ownership**: Employers create `/jobs/{jobId}` with `employerId == request.auth.uid`, `approvalStatus == 'pending'` (unless `isAdmin()`), `featured == false` (unless `isAdmin()`), and `companyVerified == false` (unless `isAdmin()` or their company profile is already verified). Public `list` queries can only read `approvalStatus == 'approved'` jobs.
6. **Application State Integrity**: Applications use deterministic IDs `{jobId}_{seekerId}`, can only be created for `approved` jobs with `status == 'submitted'`, and once `status == 'rejected'` (terminal state), only `isAdmin()` can reopen.
7. **Temporal Integrity**: `createdAt` and `updatedAt` are server-enforced via `request.time`.

## 2. "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unverified Admin Spoof**: User with `email: "sumayoh179@gmail.com"` and `email_verified: false` tries to list `/users`.
2. **Self-Suspension Bypass**: Suspended user updates `/users/{uid}` changing `isSuspended: false`.
3. **Ghost Field Injection on User**: User creates `/users/{uid}` with extra field `isAdmin: true`.
4. **PII Cross-Read**: User B tries `get(/users/{userA}/private/contact)`.
5. **CV Unauthorized Download**: Employer E without a `cvGrants/{E}_{seeker}` doc tries `get(/cvs/{seeker})`.
6. **CV List Scraping**: Signed-in user runs `list(/cvs)`.
7. **Company Self-Verification**: Employer creates `/companies/{uid}` with `verified: true`.
8. **Job Approval Bypass**: Non-admin employer creates `/jobs/{jobId}` with `approvalStatus: 'approved'` and `featured: true`.
9. **Job Ownership Hijack**: Employer A updates `/jobs/{jobB}` owned by Employer B.
10. **Application Status Shortcut / Post-Rejection Reopen**: Employer updates `/applications/{appId}` from `rejected` back to `shortlisted`.
11. **Client Timestamp Forgery**: User creates `/jobs/{jobId}` with `createdAt` set to a past timestamp instead of `request.time`.
12. **Path ID Poisoning**: User attempts to write `/jobs/../../bad` or a 300-character ID string.
