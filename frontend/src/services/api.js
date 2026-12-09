const BASE = import.meta.env.VITE_API_URL || '';

export async function registerStudent(payload) {
  const res = await fetch(`${BASE}/api/registrations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Could not submit your details. Please try again.');
  return data;
}
