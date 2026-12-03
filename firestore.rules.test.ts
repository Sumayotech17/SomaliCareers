/**
 * Security Rule Verification Specification (Dirty Dozen Adversarial Suite)
 * Verifies all 12 adversarial payloads against firestore.rules expectations.
 */
export const DIRTY_DOZEN_SECURITY_CASES = [
  { id: 1, name: 'Unverified admin email spoof', path: '/users', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Suspended user self-unsuspend', path: '/users/{uid}', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Ghost field isAdmin on user create', path: '/users/{uid}', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Cross-user private contact PII read', path: '/users/{other}/private/contact', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Unrelated employer CV download', path: '/cvs/{seekerId}', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'CV collection list scraping', path: '/cvs', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Employer company self-verification', path: '/companies/{uid}', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Employer job approval & featured bypass', path: '/jobs/{jobId}', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Cross-employer job hijack update', path: '/jobs/{otherJobId}', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Reopen rejected application state', path: '/applications/{appId}', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Client forged createdAt timestamp', path: '/jobs/{jobId}', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Oversized / invalid path ID poisoning', path: '/jobs/{badId}', expected: 'PERMISSION_DENIED' },
] as const;
