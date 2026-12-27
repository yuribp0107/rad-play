# Rad-Pool Diagnóstico Multiplayer — Security Specification

## 1. Data Invariants
1. **Verified Identity**: All reads and writes require `request.auth != null && request.auth.token.email_verified == true`.
2. **Zero PII in Shared Collections**: Neither `rooms`, `players`, nor `messages` store emails, phone numbers, or addresses — only `uid`, bounded public `displayName`, and hex badge `color`.
3. **Master Gate Membership**: Subcollections `rooms/{roomId}/messages` and `rooms/{roomId}/players` fetch parent `rooms/{roomId}` via `get()` and enforce active membership (`request.auth.uid in room.data.playerUids`). Revoking/leaving a room immediately revokes message read/write access.
4. **Atomic Join Consistency**: Joining a room requires a batch write where creating `rooms/{roomId}/players/{uid}` verifies via `getAfter()` that `uid` is present in `rooms/{roomId}.playerUids`.
5. **Terminal State Locking**: Once `rooms/{roomId}.status == 'finished'`, no further updates are permitted on the room document.
6. **Action-Based Updates & Strict Keys**: Every `update` on `rooms/{roomId}` begins with `isValidRoom(incoming())`, enforces immutable `id`, `code`, `hostUid`, `createdAt`, `updatedAt == request.time`, and narrows mutations via `affectedKeys().hasOnly(...)` per action (`join`, `leave`, `shoot`, `resolveTurn`, `hostConfig`, `finish`).
7. **Strict Boundaries & Temporal Integrity**: All strings, lists, and IDs have explicit size/regex bounds; `createdAt`/`updatedAt` strictly equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Room Create**: `auth = null` attempting `create /rooms/room_1` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: `auth.token.email_verified = false` attempting `create /rooms/room_1` -> `PERMISSION_DENIED`.
3. **Host Identity Spoofing**: `auth.uid = 'userA'` creating `/rooms/room_1` with `hostUid: 'userB'` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Room Create**: Adding ghost field `isAdmin: true` to valid room payload -> `PERMISSION_DENIED` (`hasOnly` check).
5. **Oversized Path ID Poisoning**: Creating `/rooms/<150-char-invalid-id!>` -> `PERMISSION_DENIED` (`isValidId`).
6. **Forged Client Timestamp**: Creating `/rooms/room_1` with `createdAt: Timestamp(2020-01-01)` instead of `request.time` -> `PERMISSION_DENIED`.
7. **Non-Member Chat Injection**: `userC` (not in `room.playerUids`) creating `/rooms/room_1/messages/msg_1` -> `PERMISSION_DENIED` (Master Gate).
8. **Chat Author Spoofing**: Member `userA` posting message with `authorUid: 'userB'` -> `PERMISSION_DENIED`.
9. **Chat Value Poisoning (>300 chars)**: Member `userA` posting `text` of 500 chars -> `PERMISSION_DENIED`.
10. **Out-of-Turn Shot Hijack**: Member `userB` attempting `shoot` update while `currentTurnUid == 'userA'` -> `PERMISSION_DENIED`.
11. **Terminal State Mutation**: Host attempting to update `mode` or `balls` after `status == 'finished'` -> `PERMISSION_DENIED`.
12. **Score Tampering on Another Player**: `userA` attempting to update `/rooms/room_1/players/userB` -> `PERMISSION_DENIED`.
