/**
 * Security Rules Verification Suite (Phase 0 TDD Spec)
 * Validates Dirty Dozen adversarial payloads against ShopEase Firestore rules.
 * Run with @firebase/rules-unit-testing against the Firestore emulator.
 */

export const DIRTY_DOZEN_CASES = [
  {
    name: '1. Unauthenticated Product Mutation',
    operation: 'create /products/fake-item (auth=null)',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Non-Admin Product Price Tampering',
    operation: 'update /products/sport-shoes { price: 1 } as regular customer',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Shadow Field Injection on Order',
    operation: 'create /orders/o1 with ghost field isAdminApproved: true',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Identity Spoofing on Order',
    operation: 'create /orders/o2 with userId != auth.uid',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. State Shortcutting on Order',
    operation: 'create /orders/o3 with status: "delivered", statusStep: 4',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Terminal State Violation',
    operation: 'customer update /orders/o4 where existing.status == "delivered"',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Timestamp Forgery on Order',
    operation: 'create /orders/o5 with client-supplied past createdAt',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. ID Poisoning',
    operation: 'write /products/invalid id with 200+ chars',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. PII Blanket Read',
    operation: 'userA get /users/userB/private/info',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Self-Role Escalation',
    operation: 'userA create /admins/userA or inject role: "admin" in /users/userA',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Orphaned Review',
    operation: 'create /products/nonexistent/reviews/r1',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Unverified Email Spoof',
    operation: 'admin write with email_verified: false',
    expected: 'PERMISSION_DENIED',
  },
] as const;
