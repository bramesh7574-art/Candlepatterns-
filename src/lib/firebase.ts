import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

// Blueprint-synchronized validation helpers
export const HANDLE_REGEX = /^[a-zA-Z0-9._-]+$/;
export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const MAX_HANDLE_LEN = 32;
export const MAX_NOTES_LEN = 4000;
export const MAX_MESSAGE_LEN = 2000;
export const MAX_SYMBOL_LEN = 40;
export const MAX_COMPLETED_STEPS = 25;
export const MAX_SAVED_TOOLS = 25;

export const AVATAR_PALETTE = [
  '#0F766E',
  '#1D4ED8',
  '#4338CA',
  '#047857',
  '#B45309',
  '#9A3412',
  '#334155',
];

export function deriveDefaultHandle(email: string): string {
  const local = email.split('@')[0] || 'trader';
  const cleaned = local.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 20);
  const base = cleaned.length >= 2 ? cleaned : 'trader';
  const suffix = String(Math.floor(100 + Math.random() * 900));
  return `${base}_${suffix}`.slice(0, MAX_HANDLE_LEN);
}

export function sanitizeHandle(raw: string): string {
  return raw.trim().replace(/[^a-zA-Z0-9._-]/g, '').slice(0, MAX_HANDLE_LEN);
}

export function pickAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}
