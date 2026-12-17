# Security Specification — VIDROVEL Catalog & Admin Panel

## Data Invariants
1. Unauthenticated and non-admin visitors may read ONLY `products` documents where `active == true`.
2. Inactive/draft products (`active == false`), admin records (`admins`), and admin metadata (`catalogMeta` except `seed` sentinel) are never readable by non-admin visitors.
3. Only verified administrators (`request.auth != null && request.auth.token.email_verified == true` matching bootstrapped store/developer emails or existing `/admins/{uid}`) can create, update, or delete `products`.
4. All product payloads require exact allowlisted keys, valid category enum, bounded field sizes, non-negative integer `priceCents` synchronized with `hasPrice`, valid `mercadoLivreUrl` (`""` or `https://...`), immutable `createdByUid` and `createdAt`, and server-enforced `request.time` timestamps.

## Dirty Dozen Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. Unauthenticated `create` on `/products/p1` -> Denied (`!isAdmin()`).
2. Signed-in non-admin user `create` on `/products/p1` -> Denied (`!isAdmin()`).
3. Unverified email spoofing admin email (`email_verified: false`) `create` on `/products/p1` -> Denied (`email_verified != true`).
4. Admin `create` with shadow field `{ ..., isAdminOverride: true }` -> Denied (`hasOnly` check fails).
5. Admin `create` with invalid category `'categoria-falsa'` -> Denied (`isAllowedCategory` fails).
6. Admin `create` with `hasPrice: false` and `priceCents: 19900` -> Denied (price sync invariant fails).
7. Admin `create` with `mercadoLivreUrl: 'javascript:alert(1)'` -> Denied (`^https://.*` regex fails).
8. Admin `create` with oversized `id` (>128 chars) or invalid chars `'bad/id'` -> Denied (`isValidId` fails).
9. Admin `create` spoofing `createdByUid: 'other-uid'` or client timestamp `createdAt` -> Denied.
10. Admin `update` mutating immutable `createdByUid` or `createdAt` -> Denied.
11. Unauthenticated `list` on `/products` without `where('active', '==', true)` -> Denied (`allow list` requires `existing().active == true`).
12. Non-admin `get` on `/admins/otherUid` -> Denied (PII email isolation).
