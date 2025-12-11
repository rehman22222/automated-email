import { GoogleUser, Lead } from '@/types';

const CLIENT_ID = '142069481878-2073d4q30v5guthsj641chlm5jrh003p.apps.googleusercontent.com';
const SCOPES = [
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/spreadsheets.readonly',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
  'openid',
].join(' ');

let tokenClient: google.accounts.oauth2.TokenClient | null = null;
let accessToken: string | null = null;

export function initGoogleAuth(): Promise<void> {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = () => resolve();
    document.body.appendChild(script);
  });
}

export function initGoogleAPI(): Promise<void> {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.onload = () => {
      gapi.load('client', async () => {
        await gapi.client.init({});
        resolve();
      });
    };
    document.body.appendChild(script);
  });
}

export function requestAccessToken(): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!tokenClient) {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: (response) => {
          if (response.error) {
            reject(new Error(response.error));
            return;
          }
          accessToken = response.access_token;
          resolve(response.access_token);
        },
      });
    }
    tokenClient.requestAccessToken({ prompt: '' });
  });
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string): void {
  accessToken = token;
}

export async function getUserInfo(): Promise<GoogleUser> {
  if (!accessToken) {
    throw new Error('Not authenticated with Google');
  }
  const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) throw new Error('Failed to get user info');
  return response.json();
}

export async function listGoogleSheets(): Promise<{ id: string; name: string }[]> {
  if (!accessToken) {
    throw new Error('Not authenticated with Google');
  }
  const response = await fetch(
    'https://www.googleapis.com/drive/v3/files?q=mimeType="application/vnd.google-apps.spreadsheet"&fields=files(id,name)',
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!response.ok) {
    let message = 'Failed to list sheets';
    try {
      const error = await response.json();
      message = error.error?.message || message;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }
  const data = await response.json();
  return data.files || [];
}

export async function readGoogleSheet(sheetId: string): Promise<Lead[]> {
  if (!accessToken) {
    throw new Error('Not authenticated with Google');
  }
  const metaResponse = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}?fields=sheets.properties.title`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!metaResponse.ok) {
    let message = 'Failed to get sheet metadata';
    try {
      const error = await metaResponse.json();
      message = error.error?.message || message;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }
  const meta = await metaResponse.json();
  const sheetName = meta.sheets[0]?.properties?.title || 'Sheet1';

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(sheetName)}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!response.ok) {
    let message = 'Failed to read sheet';
    try {
      const error = await response.json();
      message = error.error?.message || message;
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }
  const data = await response.json();
  
  const rows = data.values || [];
  if (rows.length < 2) return [];
  
  const headers = rows[0].map((h: string) => h.toLowerCase());
  const nameIdx = headers.findIndex((h: string) => h === 'name');
  const emailIdx = headers.findIndex((h: string) => h === 'email');
  const desigIdx = headers.findIndex((h: string) => h === 'designation' || h === 'title');

  return rows.slice(1).map((row: string[]) => ({
    name: row[nameIdx] || '',
    email: row[emailIdx] || '',
    designation: row[desigIdx] || '',
  })).filter((lead: Lead) => lead.email);
}

export async function sendEmail(to: string, subject: string, body: string): Promise<void> {
  const email = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'Content-Type: text/plain; charset=utf-8',
    '',
    body,
  ].join('\r\n');

  const base64Email = btoa(unescape(encodeURIComponent(email)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw: base64Email }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to send email');
  }
}

export function signOut(): void {
  if (accessToken) {
    google.accounts.oauth2.revoke(accessToken, () => {
      accessToken = null;
    });
  }
}
