import { useCallback, useEffect, useMemo, useState } from 'react';
import Logo from '../components/Logo.jsx';
import { COURSES } from '../data/courses.js';
import * as api from '../services/adminApi.js';

const fmt = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

const csvCell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stops spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

function exportCsv(list) {
  const head = ['Registered', 'Name', 'Course', 'Mobile', 'Alternative mobile', 'Email', 'College', 'Contacted'];
  const body = list.map((r) => [fmt(r.createdAt), r.name, r.course, r.mobile, r.altMobile, r.email, r.college, r.contacted ? 'Yes' : 'No']);
  const csv = [head, ...body].map((row) => row.map(csvCell).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `registrations-${new Date().toISOString().slice(0, 10)}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}

function Login({ onDone }) {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try { await api.adminLogin(u, p); onDone(); } catch (x) { setErr(x.message); setBusy(false); }
  }

  return (
    <main className="adm-login">
      <form className="form" onSubmit={submit}>
        <Logo size={15} />
        <h3>Admin sign in</h3>
        <label>Username
          <input required autoComplete="username" value={u} onChange={(e) => setU(e.target.value)} />
        </label>
        <label>Password
          <input required type="password" autoComplete="current-password" value={p} onChange={(e) => setP(e.target.value)} />
        </label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn full" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </main>
  );
}

function Dashboard({ onExit }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [course, setCourse] = useState('all');
  const [status, setStatus] = useState('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try { setRows(await api.fetchRegistrations()); }
    catch (e) { if (e.code === 401) return onExit(); setError(e.message); }
    setLoading(false);
  }, [onExit]);
  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => {
    const today = new Date().toDateString();
    const by = {};
    rows.forEach((r) => { by[r.course] = (by[r.course] || 0) + 1; });
    const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
    return {
      total: rows.length,
      today: rows.filter((r) => new Date(r.createdAt).toDateString() === today).length,
      fresh: rows.filter((r) => !r.contacted).length,
      top: top ? `${top[0]} (${top[1]})` : 'None yet',
    };
  }, [rows]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) =>
      (course === 'all' || r.course === course) &&
      (status === 'all' || (status === 'new') === !r.contacted) &&
      (!q || [r.name, r.email, r.college, r.mobile, r.altMobile].join(' ').toLowerCase().includes(q))
    );
  }, [rows, query, course, status]);

  async function toggle(r) {
    const set = (v) => setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, contacted: v } : x)));
    set(!r.contacted);
    try { await api.markContacted(r.id, !r.contacted); }
    catch (e) { set(r.contacted); e.code === 401 ? onExit() : setError(e.message); }
  }

  async function remove(r) {
    if (!window.confirm(`Delete the registration from ${r.name}? This cannot be undone.`)) return;
    try { await api.deleteRegistration(r.id); setRows((rs) => rs.filter((x) => x.id !== r.id)); }
    catch (e) { e.code === 401 ? onExit() : setError(e.message); }
  }

  return (
    <>
      <header className="adm-bar">
        <Logo size={15} />
        <div>
          <a href="#/">Back to site</a>
          <button className="btn ghost sm" onClick={onExit}>Sign out</button>
        </div>
      </header>
      <main className="adm">
        <h1>Registrations</h1>
        <div className="stats">
          <div className="stat"><b>{stats.total}</b><span>Total registrations</span></div>
          <div className="stat"><b>{stats.today}</b><span>Registered today</span></div>
          <div className="stat"><b>{stats.fresh}</b><span>Not contacted yet</span></div>
          <div className="stat"><b className="small">{stats.top}</b><span>Most popular course</span></div>
        </div>

        <div className="tools">
          <input type="search" placeholder="Search name, email, phone or college" aria-label="Search registrations" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select aria-label="Filter by course" value={course} onChange={(e) => setCourse(e.target.value)}>
            <option value="all">All courses</option>
            {COURSES.map((c) => <option key={c.name}>{c.name}</option>)}
          </select>
          <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
          </select>
          <button className="btn ghost sm" onClick={load}>Refresh</button>
          <button className="btn sm" onClick={() => exportCsv(shown)} disabled={!shown.length}>Export CSV</button>
        </div>
        {error && <p className="err" role="alert">{error}</p>}

        {loading ? <p className="empty">Loading registrations...</p> : (
          <>
            <p className="count">Showing {shown.length} of {rows.length}</p>
            <div className="tbl">
              <table>
                <thead>
                  <tr><th>Registered</th><th>Student</th><th>Course</th><th>Phone</th><th>College</th><th>Status</th><th><span className="sr">Actions</span></th></tr>
                </thead>
                <tbody>
                  {shown.map((r) => (
                    <tr key={r.id} className={r.contacted ? 'handled' : ''}>
                      <td>{fmt(r.createdAt)}</td>
                      <td><strong>{r.name}</strong><br /><a href={`mailto:${r.email}`}>{r.email}</a></td>
                      <td>{r.course}</td>
                      <td>
                        <a href={`tel:+91${r.mobile}`}>{r.mobile}</a>{' '}
                        <a className="wa" href={`https://wa.me/91${r.mobile}`} target="_blank" rel="noreferrer">WhatsApp</a>
                        <br /><small>Alt:</small> <a href={`tel:+91${r.altMobile}`}>{r.altMobile}</a>
                      </td>
                      <td>{r.college}</td>
                      <td><button className={`status${r.contacted ? ' on' : ''}`} onClick={() => toggle(r)} title="Click to change">{r.contacted ? 'Contacted' : 'New'}</button></td>
                      <td><button className="del" onClick={() => remove(r)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!shown.length && (
                <p className="empty">{rows.length ? 'No registrations match these filters.' : 'No registrations yet. New sign-ups will appear here.'}</p>
              )}
            </div>
          </>
        )}
      </main>
    </>
  );
}

export default function Admin() {
  const [authed, setAuthed] = useState(Boolean(api.getToken()));
  const exit = useCallback(() => { api.adminLogout(); setAuthed(false); }, []);

  useEffect(() => {
    const prev = document.title;
    document.title = 'Admin | Append Skills';
    return () => { document.title = prev; };
  }, []);

  return authed ? <Dashboard onExit={exit} /> : <Login onDone={() => setAuthed(true)} />;
}
