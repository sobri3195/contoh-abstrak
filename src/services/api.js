export const API_URL = import.meta.env.VITE_GAS_API_URL;

export const isApiConfigured = Boolean(API_URL);

async function request(action, payload = {}) {
  if (!API_URL) {
    throw new Error('Environment variable VITE_GAS_API_URL belum diatur.');
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({ action, ...payload }),
  });

  const text = await response.text();
  let result;

  try {
    result = JSON.parse(text);
  } catch {
    throw new Error('Response backend bukan JSON valid. Periksa URL deployment Apps Script.');
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Request gagal diproses.');
  }

  return result;
}

export async function getContacts() {
  const result = await request('read');
  return result.data || [];
}

export async function createContact(data) {
  const result = await request('create', { data });
  return result.data;
}

export async function updateContact(id, data) {
  const result = await request('update', { id, data });
  return result.data;
}

export async function deleteContact(id) {
  const result = await request('delete', { id });
  return result.data;
}
