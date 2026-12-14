# SPARES OUT Firestore Security Specification

## 1. Data Invariants
- Every document in `/customers/{customerId}` belongs strictly to the authenticated Firebase user whose `request.auth.uid == customerId`.
- `uid` and `email` must match the verified Firebase Auth identity (`request.auth.uid` and `request.auth.token.email`) and are immutable after creation.
- `createdAt` must equal `request.time` on creation and remain immutable on updates.
- `updatedAt` must equal `request.time` on both creation and updates.
- All string fields have strict `.size()` bounds; IDs match `^[a-zA-Z0-9_\-]+$`.
- Collection `list` queries on `/customers` are completely denied to prevent PII enumeration.
- All write operations require `request.auth.token.email_verified == true`.
- Passwords are never stored in Firestore or `localStorage`; Firebase Authentication handles all credential storage and verification.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: Anonymous client calls `get(/customers/user123)`.
2. **Cross-User PII Read**: Authenticated `userA` calls `get(/customers/userB)`.
3. **Collection Scrape (`list`)**: Authenticated `userA` runs `list(/customers)`.
4. **Unverified Email Write**: Authenticated user with `email_verified: false` calls `create(/customers/userA)`.
5. **Identity Spoofing on Create**: `userA` creates `/customers/userA` with `uid: "userB"`.
6. **Email Spoofing on Create**: `userA` creates `/customers/userA` with `email: "victim@example.com"`.
7. **Shadow Field / Privilege Escalation**: `userA` creates `/customers/userA` with ghost field `isAdmin: true` or `role: "admin"`.
8. **ID Poisoning**: Creating `/customers/../../../evil` or a 200-char document ID.
9. **Resource Exhaustion (Value Poisoning)**: Setting `fullName` to a 500-char string or `phone` to a 500-char string.
10. **Immutable Field Tampering**: Updating `uid`, `email`, or `createdAt` on an existing `/customers/userA` document.
11. **Client Timestamp Forgery**: Creating or updating with a forged past/future `createdAt` or `updatedAt` != `request.time`.
12. **Unauthorized Delete**: Non-owner or unverified user attempting to delete `/customers/userA`.
