/**
 * Phase 0 Security TDD Specification for Rad-Pool Diagnóstico Multiplayer
 * Verifies all 12 "Dirty Dozen" adversarial payloads return PERMISSION_DENIED
 * against firestore.rules using @firebase/rules-unit-testing.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  actor: { uid: string; emailVerified: boolean } | null;
  operation: 'create' | 'update' | 'get' | 'list';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Room Create',
    actor: null,
    operation: 'create',
    path: 'rooms/rx_room_01',
    payload: { id: 'rx_room_01', hostUid: 'anon' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Spoof',
    actor: { uid: 'userA', emailVerified: false },
    operation: 'create',
    path: 'rooms/rx_room_01',
    payload: { id: 'rx_room_01', hostUid: 'userA' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Host Identity Spoofing',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'create',
    path: 'rooms/rx_room_01',
    payload: { id: 'rx_room_01', hostUid: 'userB' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Room Create',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'create',
    path: 'rooms/rx_room_01',
    payload: { id: 'rx_room_01', hostUid: 'userA', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Oversized / Invalid Path ID Poisoning',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'create',
    path: `rooms/${'a'.repeat(140)}!`,
    payload: { id: 'bad!' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Forged Client Timestamp on Create',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'create',
    path: 'rooms/rx_room_01',
    payload: { id: 'rx_room_01', hostUid: 'userA', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Non-Member Chat Injection',
    actor: { uid: 'outsiderC', emailVerified: true },
    operation: 'create',
    path: 'rooms/rx_room_01/messages/msg_1',
    payload: { roomId: 'rx_room_01', authorUid: 'outsiderC', text: 'Hola' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Chat Author UID Spoofing',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'create',
    path: 'rooms/rx_room_01/messages/msg_2',
    payload: { roomId: 'rx_room_01', authorUid: 'userB', text: 'Soy B' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Chat Text Boundary Overflow (>300 chars)',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'create',
    path: 'rooms/rx_room_01/messages/msg_3',
    payload: { roomId: 'rx_room_01', authorUid: 'userA', text: 'x'.repeat(500) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Out-of-Turn Shot Hijack',
    actor: { uid: 'userB', emailVerified: true },
    operation: 'update',
    path: 'rooms/rx_room_01',
    payload: { lastShot: { shotId: 's2', shooterUid: 'userB', shooterName: 'B', aimAngle: 0.2, kvp: 70 } },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Terminal State Mutation After Finished',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'update',
    path: 'rooms/rx_room_finished',
    payload: { mode: 'exam' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Cross-Player Score Tampering',
    actor: { uid: 'userA', emailVerified: true },
    operation: 'update',
    path: 'rooms/rx_room_01/players/userB',
    payload: { score: 99999 },
    expected: 'PERMISSION_DENIED',
  },
];
