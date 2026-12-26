export interface AuthStatusResponse {
  setupRequired: boolean;
  authSource: 'env' | 'local';
  authenticated: boolean;
  username: string | null;
}

export interface AuthSuccessResponse {
  token: string;
  username: string;
  authSource: 'env' | 'local';
  defaultPromptTemplate: string | null;
  defaultPromptUpdatedAt: number | null;
}

export interface DefaultPromptResponse {
  defaultPromptTemplate: string | null;
  defaultPromptUpdatedAt: number | null;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = typeof payload?.error === 'string' ? payload.error : 'Request failed. Please try again.';
    throw new Error(message);
  }
  return payload as T;
}

export function fetchAuthStatus(token?: string | null): Promise<AuthStatusResponse> {
  return requestJson<AuthStatusResponse>('/api/auth/status', { method: 'GET' }, token);
}

export function setupOwnerAccount(username: string, password: string): Promise<AuthSuccessResponse> {
  return requestJson<AuthSuccessResponse>('/api/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export function loginOwner(username: string, password: string): Promise<AuthSuccessResponse> {
  return requestJson<AuthSuccessResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export function logoutOwner(token: string | null): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }, token);
}

export function updateOwnerCredentials(
  token: string,
  payload: { currentPassword: string; newUsername: string; newPassword?: string }
): Promise<{ token: string; username: string; authSource: 'local' }> {
  return requestJson('/api/auth/credentials', {
    method: 'PUT',
    body: JSON.stringify(payload),
  }, token);
}

export function fetchDefaultPrompt(token: string): Promise<DefaultPromptResponse> {
  return requestJson<DefaultPromptResponse>('/api/settings/default-prompt', { method: 'GET' }, token);
}

export function saveDefaultPrompt(token: string, template: string): Promise<DefaultPromptResponse> {
  return requestJson<DefaultPromptResponse>(
    '/api/settings/default-prompt',
    {
      method: 'PUT',
      body: JSON.stringify({ template }),
    },
    token
  );
}

export function resetDefaultPrompt(token: string): Promise<DefaultPromptResponse> {
  return requestJson<DefaultPromptResponse>('/api/settings/default-prompt', { method: 'DELETE' }, token);
}
