# Security Specification — CandlePath

## 1. Data Invariants
1. **Zero Phone PII**: No phone number fields exist anywhere in the schema or application.
2. **Split PII Isolation**: Email addresses live exclusively in `/users/{userId}/private/account`, readable and writable only by `request.auth.uid == userId` with `request.auth.token.email_verified == true`.
3. **Public Handle Safety**: `/users/{userId}` stores only `uid`, `handle`, `avatarColor`, `createdAt`, `updatedAt`. No email, phone, or password fields.
4. **Master Gate Membership**: Access to `/channels/{channelId}/messages/{messageId}` requires both `exists(/channels/{channelId})` and `exists(/channels/{channelId}/members/$(request.auth.uid))`.
5. **Direct Chat Isolation**: Only the two UIDs in `directChats/{chatId}.participantIds` may read, list, or post inside that direct chat or its `messages` subcollection.
6. **Zero Raw Media Blobs in Firestore**: Images and videos are uploaded to the authenticated Express media API and referenced strictly by UUID (`mediaId`), never base64 strings.
7. **Immutable Ownership & Timestamps**: `uid`, `senderId`, `roomId`, `createdAt`, and `joinedAt` cannot be modified after creation. Server timestamp (`request.time`) is strictly required.
8. **Strict Key Allowlists**: Every `create` uses `hasAll` + `hasOnly` and every `update` uses `diff().affectedKeys().hasOnly(...)` paired with the entity validator helper.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow Field Injection on Public Profile**: `{ uid: "u1", handle: "alex", avatarColor: "#0F766E", isAdmin: true, createdAt: NOW, updatedAt: NOW }` -> DENIED (`hasOnly`).
2. **PII Leak Attempt (Cross-User Private Read)**: User `u2` performs `get /users/u1/private/account` -> DENIED (`uid == userId`).
3. **Email Spoofing Write**: User `u1` with `email_verified: false` writes `/users/u1/private/account` -> DENIED (`isVerified()`).
4. **Identity Spoofing in Channel Message**: User `u1` posts `{ ..., senderId: "u2" }` -> DENIED (`senderId == request.auth.uid`).
5. **Unjoined Channel Snooping**: Non-member `u3` calls `list /channels/beginners-lounge/messages` -> DENIED (Master Gate `exists(members/u3)`).
6. **ID Poisoning Attack**: Create `/channels/` + 200-char non-ASCII ID -> DENIED (`isValidId`).
7. **Unbounded Array Bomb**: Update `/users/u1/private/account` with `completedSteps` of length 100 -> DENIED (`size() <= 25`).
8. **Value Poisoning on Update**: Update message `text` to integer `12345` or 5000-char string -> DENIED (`isValidChatMessage` wraps `allow update`).
9. **Client Timestamp Forgery**: Create message with `createdAt: "2020-01-01T00:00:00Z"` -> DENIED (`createdAt == request.time`).
10. **Role Self-Escalation in Channel Member**: Create `/channels/chart-reviews/members/u1` with `role: "owner"` -> DENIED unless channel creator.
11. **Direct Chat Intrusion**: User `u3` reads `/directChats/u1_u2/messages` -> DENIED (`request.auth.uid in parent.participantIds`).
12. **Ghost Direct Chat Participant Count**: Create `/directChats/u1_u2_u3` with 3 participants -> DENIED (`participantIds.size() == 2`).
