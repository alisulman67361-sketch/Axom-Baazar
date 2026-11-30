# ShopEase Firestore Security Specification

## 1. Data Invariants
1. **Catalog Integrity (`/products/{productId}`)**: Products can be read publicly for storefront browsing, but only verified admins (`isAdmin()`) may create, update, or delete products or adjust inventory prices/discounts. (Authenticated checkout stock decrements are performed via a bounded `stock` decrement update action or admin sync).
2. **Review Integrity (`/products/{productId}/reviews/{reviewId}`)**: A review cannot exist without an existing parent product in `/products/{productId}`, must have `userId == request.auth.uid`, rating `1..5`, and server timestamp `createdAt == request.time`.
3. **PII Isolation (`/users/{userId}` vs `/users/{userId}/private/{docId}`)**: Emails, phone numbers, saved delivery addresses, and wishlists reside exclusively in `/users/{userId}/private/info`, accessible only to `isOwner(userId)` or `isAdmin()`. Public `/users/{userId}` contains no PII and cannot self-assign admin privileges.
4. **Order Integrity (`/orders/{orderId}`)**: An order must have `userId == request.auth.uid`, initial `status == 'confirmed'` and `statusStep == 0`, server timestamps `createdAt == request.time` and `updatedAt == request.time`, and bounded `items.size() >= 1 && items.size() <= 50`. Once `status` reaches `'delivered'` or `'cancelled'`, non-admins cannot mutate the order.
5. **List Query Enforcement**: `/orders` list queries require `resource.data.userId == request.auth.uid || isAdmin()`. `/users` list queries require `isAdmin() || resource.data.uid == request.auth.uid`.

## 2. Dirty Dozen Adversarial Payloads
1. **Unauthenticated Product Mutation**: `create /products/fake-item` with `auth == null` -> `PERMISSION_DENIED`.
2. **Non-Admin Product Price Tampering**: Customer updates `/products/sport-shoes` setting `price: 1` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Order**: Authenticated user creates `/orders/o1` with extra ghost field `isAdminApproved: true` -> `PERMISSION_DENIED`.
4. **Identity Spoofing on Order**: User A creates `/orders/o2` with `userId: "userB"` -> `PERMISSION_DENIED`.
5. **State Shortcutting on Order**: User creates `/orders/o3` with `status: "delivered"`, `statusStep: 4` -> `PERMISSION_DENIED`.
6. **Terminal State Violation**: Customer tries to update `/orders/o4` whose `status == "delivered"` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery on Order**: User creates `/orders/o5` with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Request to `/products/` + 200-char invalid ID with spaces/slashes -> `PERMISSION_DENIED`.
9. **PII Blanket Read**: User A attempts `get /users/userB/private/info` -> `PERMISSION_DENIED`.
10. **Self-Role Escalation**: User A creates `/admins/userA` or injects `role: "admin"` into `/users/userA` -> `PERMISSION_DENIED`.
11. **Orphaned Review**: User creates review under `/products/nonexistent-id/reviews/r1` -> `PERMISSION_DENIED`.
12. **Unverified Email Spoof**: User with `email == 'alisulman67361@gmail.com'` and `email_verified == false` tries admin write -> `PERMISSION_DENIED`.
