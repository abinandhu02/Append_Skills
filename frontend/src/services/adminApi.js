const BASE = import.meta.env.VITE_API_URL || '';
const KEY = 'as_admin_token';

export const getToken = () => { try { return sessionStorage.getItem(KEY) || ''; } catch { return ''; } };
const setToken = (t) => { try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY); } catch { /* ignore */ } };

async function call(path, options = {}) {
  const res = await fetch(`${BASE}/api/admin${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}`, ...options.headers },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/login') {
    setToken('');
    throw Object.assign(new Error(data.message || 'Session expired'), { code: 401 });
  }
  if (!res.ok) throw new Error(data.message || 'Request failed. Please try again.');
  return data;
}

export async function adminLogin(username, password) {
  const data = await call('/login', { method: 'POST', body: JSON.stringify({ username, password }) });
  setToken(data.token);
}
export const adminLogout = () => setToken('');
export const fetchRegistrations = async () => (await call('/registrations')).rows;
export const markContacted = (id, contacted) => call(`/registrations/${id}`, { method: 'PATCH', body: JSON.stringify({ contacted }) });
export const deleteRegistration = (id) => call(`/registrations/${id}`, { method: 'DELETE' });
