import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = [
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/gmail.readonly'
];

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));
provider.setCustomParameters({
  prompt: 'consent'
});

// Flag to indicate if we are in the middle of a sign-in flow.
let isSigningIn = false;
// Cache the access token strictly in memory.
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{
  user: User;
  accessToken: string;
} | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to obtain Gmail access token from Google Sign-In');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

function toBase64Url(str: string): string {
  const utf8Bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function encodeMimeHeaderUtf8(text: string): string {
  // Use RFC 2047 UTF-8 Base64 encoding so em-dashes and symbols render cleanly in Gmail subjects
  const utf8Bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  return `=?UTF-8?B?${btoa(binary)}?=`;
}

export interface SaveGmailDraftInput {
  toEmail: string;
  recipientName: string;
  subject: string;
  body: string;
  existingGmailDraftId?: string;
  threadId?: string;
  attachmentPdfName?: string;
  attachmentPdfBase64?: string;
}

export interface SaveGmailDraftResult {
  gmailDraftId: string;
  messageId?: string;
  threadId?: string;
}

function wrapBase64Lines(base64Str: string, lineLength = 76): string {
  const clean = base64Str.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
  const chunks: string[] = [];
  for (let i = 0; i < clean.length; i += lineLength) {
    chunks.push(clean.slice(i, i + lineLength));
  }
  return chunks.join('\r\n');
}

export async function saveDraftToGmailApi(
  input: SaveGmailDraftInput
): Promise<SaveGmailDraftResult> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('AUTH_REQUIRED');
  }

  const safeRecipientName = input.recipientName.replace(/"/g, '');
  const toHeader = safeRecipientName
    ? `"${safeRecipientName}" <${input.toEmail.trim()}>`
    : input.toEmail.trim();

  let mimeLines: string[];

  if (input.attachmentPdfBase64 && input.attachmentPdfName) {
    const boundary = `apple_mail_studio_${Date.now().toString(36)}`;
    const safeFileName = input.attachmentPdfName.replace(/[^a-zA-Z0-9._-]/g, '_');
    mimeLines = [
      `To: ${toHeader}`,
      `Subject: ${encodeMimeHeaderUtf8(input.subject)}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/mixed; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: 8bit',
      '',
      input.body,
      '',
      `--${boundary}`,
      `Content-Type: application/pdf; name="${safeFileName}"`,
      `Content-Disposition: attachment; filename="${safeFileName}"`,
      'Content-Transfer-Encoding: base64',
      '',
      wrapBase64Lines(input.attachmentPdfBase64),
      `--${boundary}--`
    ];
  } else {
    mimeLines = [
      `To: ${toHeader}`,
      `Subject: ${encodeMimeHeaderUtf8(input.subject)}`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: 8bit',
      '',
      input.body
    ];
  }

  const rawMime = mimeLines.join('\r\n');
  const encodedRaw = toBase64Url(rawMime);

  const messagePayload: { raw: string; threadId?: string } = { raw: encodedRaw };
  if (input.threadId) {
    messagePayload.threadId = input.threadId;
  }

  // If this draft was already saved to Gmail, try updating it first
  if (input.existingGmailDraftId) {
    const updateRes = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/drafts/${encodeURIComponent(
        input.existingGmailDraftId
      )}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: input.existingGmailDraftId,
          message: messagePayload
        })
      }
    );

    if (updateRes.ok) {
      const data = await updateRes.json();
      return {
        gmailDraftId: data.id,
        messageId: data.message?.id,
        threadId: data.message?.threadId || input.threadId
      };
    }
    if (updateRes.status === 401 || updateRes.status === 403) {
      cachedAccessToken = null;
      throw new Error('AUTH_REQUIRED');
    }
    // If 404 (draft was deleted inside Gmail), fall through to create a fresh draft
  }

  const createRes = await fetch(
    'https://gmail.googleapis.com/gmail/v1/users/me/drafts',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: messagePayload
      })
    }
  );

  if (createRes.status === 401 || createRes.status === 403) {
    cachedAccessToken = null;
    throw new Error('AUTH_REQUIRED');
  }

  if (!createRes.ok) {
    const errBody = await createRes.text().catch(() => '');
    throw new Error(
      `Gmail API error (${createRes.status}): ${errBody || createRes.statusText}`
    );
  }

  const data = await createRes.json();
  return {
    gmailDraftId: data.id,
    messageId: data.message?.id,
    threadId: data.message?.threadId || input.threadId
  };
}

export interface ReplyScanTarget {
  draftId: string;
  toEmail: string;
  company: string;
}

export interface DetectedGmailReply {
  draftId: string;
  repliedAt: string;
  replySnippet: string;
  replySubject?: string;
  replyFrom?: string;
  threadId?: string;
}

export async function scanGmailForRepliesApi(
  targets: ReplyScanTarget[]
): Promise<Record<string, DetectedGmailReply>> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('AUTH_REQUIRED');
  }

  const validTargets = targets.filter((t) => t.toEmail && t.toEmail.includes('@'));
  if (validTargets.length === 0) {
    return {};
  }

  // Build Gmail search query matching incoming messages from target emails or company domains
  const queryParts = new Set<string>();
  validTargets.forEach((t) => {
    const cleanEmail = t.toEmail.trim().toLowerCase();
    queryParts.add(`from:${cleanEmail}`);
    const domain = cleanEmail.split('@')[1];
    if (
      domain &&
      !['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com'].includes(
        domain
      )
    ) {
      queryParts.add(`from:@${domain}`);
    }
  });

  const q = `-from:me (${Array.from(queryParts).slice(0, 24).join(' OR ')})`;
  const listUrl = `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(
    q
  )}&maxResults=25`;

  const listRes = await fetch(listUrl, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (listRes.status === 401 || listRes.status === 403) {
    cachedAccessToken = null;
    throw new Error('AUTH_REQUIRED');
  }

  if (!listRes.ok) {
    const errText = await listRes.text().catch(() => '');
    throw new Error(
      `Gmail Reply Scan error (${listRes.status}): ${errText || listRes.statusText}`
    );
  }

  const listData = await listRes.json();
  const messages: Array<{ id: string; threadId: string }> = listData.messages || [];
  if (messages.length === 0) {
    return {};
  }

  const detectedByDraftId: Record<string, DetectedGmailReply> = {};

  // Inspect metadata for up to 15 most recent matching messages
  const topMessages = messages.slice(0, 15);
  await Promise.all(
    topMessages.map(async (msg) => {
      try {
        const detailRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(
            msg.id
          )}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        if (!detailRes.ok) return;
        const detail = await detailRes.json();
        const headers: Array<{ name: string; value: string }> =
          detail.payload?.headers || [];
        const fromHeader =
          headers.find((h) => h.name.toLowerCase() === 'from')?.value || '';
        const subjectHeader =
          headers.find((h) => h.name.toLowerCase() === 'subject')?.value || '';
        const dateHeader =
          headers.find((h) => h.name.toLowerCase() === 'date')?.value || '';
        const snippet: string = detail.snippet || 'Reply received in Gmail';

        const fromLower = fromHeader.toLowerCase();

        for (const target of validTargets) {
          if (detectedByDraftId[target.draftId]) continue;
          const targetEmail = target.toEmail.trim().toLowerCase();
          const targetDomain = targetEmail.split('@')[1];
          const isExactMatch = fromLower.includes(targetEmail);
          const isDomainMatch =
            targetDomain &&
            !['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com'].includes(
              targetDomain
            ) &&
            fromLower.includes(`@${targetDomain}`);

          if (isExactMatch || isDomainMatch) {
            let formattedTime = 'Recent';
            if (dateHeader) {
              const parsedDate = new Date(dateHeader);
              if (!Number.isNaN(parsedDate.getTime())) {
                formattedTime = parsedDate.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric'
                });
              }
            }
            detectedByDraftId[target.draftId] = {
              draftId: target.draftId,
              repliedAt: formattedTime,
              replySnippet: snippet,
              replySubject: subjectHeader,
              replyFrom: fromHeader,
              threadId: detail.threadId || msg.threadId
            };
          }
        }
      } catch {
        // Ignore single message fetch error
      }
    })
  );

  return detectedByDraftId;
}

