/**
 * Payload-first security verification cases matching security_spec.md.
 * Documents all 12 adversarial payloads expected to return PERMISSION_DENIED
 * against firestore.rules when executed under @firebase/rules-unit-testing.
 */

export interface SecurityTestCase {
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean };
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    name: 'Shadow field injection on public trader profile',
    collectionPath: 'users/u1',
    operation: 'create',
    auth: { uid: 'u1', email: 'u1@example.com', email_verified: true },
    payload: {
      uid: 'u1',
      handle: 'alex',
      avatarColor: '#0F766E',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Cross-user PII leak read on private account',
    collectionPath: 'users/u1/private/account',
    operation: 'get',
    auth: { uid: 'u2', email: 'u2@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Unverified email write blocked on private account',
    collectionPath: 'users/u1/private/account',
    operation: 'create',
    auth: { uid: 'u1', email: 'u1@example.com', email_verified: false },
    payload: {
      uid: 'u1',
      email: 'u1@example.com',
      hideEmailInChat: true,
      ephemeralMediaHours: 24,
      completedSteps: [],
      savedToolIds: [],
      notes: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Identity spoofing in channel message',
    collectionPath: 'channels/beginners-lounge/messages/m1',
    operation: 'create',
    auth: { uid: 'u1', email: 'u1@example.com', email_verified: true },
    payload: {
      id: 'm1',
      roomId: 'beginners-lounge',
      senderId: 'u2',
      senderHandle: 'spoof',
      senderColor: '#0F766E',
      text: 'Spoofed sender',
      mediaType: 'none',
      mediaId: '',
      mediaMime: '',
      mediaName: '',
      mediaSize: 0,
      expiresAtMs: 0,
      tradingViewSymbol: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Non-member snooping channel messages',
    collectionPath: 'channels/beginners-lounge/messages',
    operation: 'list',
    auth: { uid: 'u3', email: 'u3@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'ID poisoning with oversized channel ID',
    collectionPath: `channels/${'x'.repeat(200)}`,
    operation: 'create',
    auth: { uid: 'u1', email: 'u1@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Unbounded array bomb on completedSteps',
    collectionPath: 'users/u1/private/account',
    operation: 'update',
    auth: { uid: 'u1', email: 'u1@example.com', email_verified: true },
    payload: {
      completedSteps: Array.from({ length: 40 }, (_, i) => `step-${i}`),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Value poisoning on message text',
    collectionPath: 'channels/beginners-lounge/messages/m2',
    operation: 'create',
    auth: { uid: 'u1', email: 'u1@example.com', email_verified: true },
    payload: {
      id: 'm2',
      roomId: 'beginners-lounge',
      senderId: 'u1',
      senderHandle: 'alex',
      senderColor: '#0F766E',
      text: 'a'.repeat(3000),
      mediaType: 'none',
      mediaId: '',
      mediaMime: '',
      mediaName: '',
      mediaSize: 0,
      expiresAtMs: 0,
      tradingViewSymbol: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Client timestamp forgery on message creation',
    collectionPath: 'channels/beginners-lounge/messages/m3',
    operation: 'create',
    auth: { uid: 'u1', email: 'u1@example.com', email_verified: true },
    payload: {
      id: 'm3',
      roomId: 'beginners-lounge',
      senderId: 'u1',
      senderHandle: 'alex',
      senderColor: '#0F766E',
      text: 'Forged time',
      mediaType: 'none',
      mediaId: '',
      mediaMime: '',
      mediaName: '',
      mediaSize: 0,
      expiresAtMs: 0,
      tradingViewSymbol: '',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Role self-escalation in channel membership',
    collectionPath: 'channels/chart-reviews/members/u1',
    operation: 'create',
    auth: { uid: 'u1', email: 'u1@example.com', email_verified: true },
    payload: {
      uid: 'u1',
      handle: 'alex',
      role: 'owner',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Direct chat intrusion by third user',
    collectionPath: 'directChats/u1_u2/messages',
    operation: 'list',
    auth: { uid: 'u3', email: 'u3@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Direct chat with 3 participants rejected',
    collectionPath: 'directChats/u1_u2_u3',
    operation: 'create',
    auth: { uid: 'u1', email: 'u1@example.com', email_verified: true },
    payload: {
      id: 'u1_u2_u3',
      participantIds: ['u1', 'u2', 'u3'],
      participantHandles: ['one', 'two'],
    },
    expected: 'PERMISSION_DENIED',
  },
];
