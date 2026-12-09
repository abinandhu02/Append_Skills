import { useState } from 'react';
import { COURSES } from '../data/courses.js';
import { registerStudent } from '../services/api.js';

const EMPTY = { name: '', mobile: '', altMobile: '', email: '', college: '' };

export default function RegisterForm({ course, setCourse }) {
  const [f, setF] = useState(EMPTY);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const on = (key, digits) => (e) =>
    setF({ ...f, [key]: digits ? e.target.value.replace(/\D/g, '') : e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setStatus('loading');
    try {
      await registerStudent({ ...f, course });
      setStatus('done');
    } catch (err) {
      setError(err.message);
      setStatus('idle');
    }
  }

  if (status === 'done') {
    return (
      <div className="done" role="status">
        <svg className="check" viewBox="0 0 52 52" aria-hidden="true">
          <circle cx="26" cy="26" r="24" pathLength="1" />
          <path d="M14 27l8 8 16-17" pathLength="1" />
        </svg>
        <h3>Details collected, we will contact you shortly...</h3>
        <p>Your registration for {course} is saved.</p>
      </div>
    );
  }

  return (
    <form className="form reveal" onSubmit={submit}>
      <h3>Register for a course</h3>
      <label>Full name
        <input required minLength={2} maxLength={100} autoComplete="name" placeholder="Your name" value={f.name} onChange={on('name')} />
      </label>
      <label>Course
        <select value={course} onChange={(e) => setCourse(e.target.value)}>
          {COURSES.map((c) => <option key={c.name}>{c.name}</option>)}
        </select>
      </label>
      <div className="two">
        <label>Mobile number
          <input required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} autoComplete="tel" placeholder="10-digit number" title="Enter a 10-digit mobile number" value={f.mobile} onChange={on('mobile', true)} />
        </label>
        <label>Alternative mobile number
          <input required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} placeholder="10-digit number" title="Enter a 10-digit mobile number" value={f.altMobile} onChange={on('altMobile', true)} />
        </label>
      </div>
      <label>Email
        <input required type="email" maxLength={150} autoComplete="email" placeholder="you@example.com" value={f.email} onChange={on('email')} />
      </label>
      <label>College name
        <input required minLength={2} maxLength={150} placeholder="Your college" value={f.college} onChange={on('college')} />
      </label>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn full" disabled={status === 'loading'}>
        {status === 'loading' ? 'Submitting...' : 'Submit details'}
      </button>
    </form>
  );
}
