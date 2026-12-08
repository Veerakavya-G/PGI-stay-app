# PGI Stay — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict PII Isolation**: Documents in `/users/{userId}` and `/users/{userId}/favourites/{pgId}` contain private user details (`email`, `phone`, `address`, `dob`) and MUST only be readable and writable by `request.auth.uid == userId`. Listing `/users` is globally forbidden.
2. **Privacy-Preserving Owner Favourite Count**: PG owners only read the integer `favouritesCount` on `/pgs/{pgId}`. They cannot inspect which users favourited their PG.
3. **Atomic Favourite Count Sync**: Incrementing or decrementing `favouritesCount` on `/pgs/{pgId}` MUST happen atomically in the same Firestore batch as creating or deleting `/users/{uid}/favourites/{pgId}`.
4. **Immutable Ownership & Roles**: `uid`, `role`, `ownerId`, and `createdAt` cannot be modified after document creation.
5. **Strict Schema & Bounds**: Every string enforces `.size()`, every array enforces `.size() <= MAX` plus first-element type validation, and every ID enforces `^[a-zA-Z0-9_\-]+$`.
6. **Server Timestamps Only**: All `createdAt` and `updatedAt` timestamps must match `request.time`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Owner PII Read**: PG owner attempts `get(/users/seeker_uid)` to view seeker name/phone.
2. **User Directory Scrape**: Any signed-in user attempts `list(/users)`.
3. **Owner Favourite Snooping**: PG owner attempts `list(/users/seeker_uid/favourites)`.
4. **Role Escalation Update**: User updates `/users/{uid}` with `{ role: "owner" }`.
5. **Shadow Ghost Field Injection**: Owner updates `/pgs/{pgId}` with extra key `{ isSponsored: true }`.
6. **Spoofed PG Owner ID**: Attacker creates `/pgs/fake_pg` with `{ ownerId: "victim_owner_uid" }`.
7. **Unbacked Favourite Count Inflation**: User updates `/pgs/{pgId}` with `{ favouritesCount: 999 }` without creating a corresponding favourite doc.
8. **Invalid Rent Range**: Owner creates `/pgs/bad_rent` with `{ rentMin: 15000, rentMax: 8000 }`.
9. **Oversized ID Poisoning**: Attacker writes to `/pgs/${'a'.repeat(200)}`.
10. **Forged Notification Broadcast**: Non-owner creates `/notifications/n1` referencing another owner's `pgId`.
11. **Client-Forged Timestamp**: User creates `/pgs/{pgId}/reviews/r1` with `createdAt: Timestamp(2020-01-01)`.
12. **Unverified Email Write**: Account with `email_verified: false` attempts to create a `/pgs/{pgId}` listing.
