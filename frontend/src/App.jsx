import { useEffect, useState } from 'react';
import Logo from './components/Logo.jsx';
import RegisterForm from './components/RegisterForm.jsx';
import { COURSES } from './data/courses.js';

const WHY = [
  { t: 'Evenings, 6 to 9 PM', d: 'Classes begin after college hours, so you never have to choose between lectures and learning.' },
  { t: 'Hands-on from day one', d: 'Every session is spent writing code, building dashboards and querying real data, not watching slides.' },
  { t: 'Made for college students', d: 'We start where you are and move at a pace that fits a student schedule, with projects you can show in interviews.' },
];

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (list) => list.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function CourseCard({ c, onEnroll }) {
  const move = (e) => {
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    el.style.setProperty('--ry', `${((x / r.width - 0.5) * 7).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${((0.5 - y / r.height) * 7).toFixed(2)}deg`);
  };
  const leave = (e) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
  };
  return (
    <div className={`cell reveal${c.flagship ? ' wide' : ''}`}>
      <article className={`card${c.flagship ? ' flag' : ''}`} onMouseMove={move} onMouseLeave={leave}>
        {c.flagship && <span className="tag">Flagship course</span>}
        <div className="ico" aria-hidden="true">{c.icon}</div>
        <h3>{c.name}</h3>
        <p className="desc">{c.desc}</p>
        <div className="chips">{c.topics.map((t) => <span key={t}>{t}</span>)}</div>
        <div className="demand">
          <div className="dhead">
            <strong>Market demand</strong>
            <span className="meter" role="img" aria-label={`Demand ${c.level} out of 5`}>
              {[0, 1, 2, 3, 4].map((i) => <u key={i} className={i < c.level ? 'on' : ''} />)}
            </span>
          </div>
          <p>{c.demand}</p>
        </div>
        <button className="btn sm" onClick={() => onEnroll(c.name)}>Enroll now</button>
      </article>
    </div>
  );
}

export default function App() {
  const [splash, setSplash] = useState(true);
  const [gone, setGone] = useState(false);
  const [course, setCourse] = useState(COURSES[0].name);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const t1 = setTimeout(() => { setSplash(false); document.body.style.overflow = ''; }, 2900);
    const t2 = setTimeout(() => setGone(true), 3700);
    return () => { clearTimeout(t1); clearTimeout(t2); document.body.style.overflow = ''; };
  }, []);
  useReveal();

  const heroMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const enroll = (name) => {
    setCourse(name);
    document.getElementById('register').scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {!gone && (
        <div className={`splash${splash ? '' : ' out'}`}>
          <Logo size={44} />
        </div>
      )}

      <nav>
        <a href="#top" aria-label="Append Skills home"><Logo size={16} delay={2.6} /></a>
        <div className="links">
          <a href="#courses">Courses</a>
          <a href="#why">Why us</a>
          <a className="navbtn" href="#register">Register</a>
        </div>
      </nav>

      <header className="hero" id="top" onMouseMove={heroMove}>
        <div className="orb o1" /><div className="orb o2" />
        <p className="pill up" style={{ '--i': 0 }}>Evening batches, 6 to 9 PM</p>
        <h1 className="grad up" style={{ '--i': 1 }}>Learn AI.<br />Build your future.</h1>
        <p className="lead up" style={{ '--i': 2 }}>
          Hands-on courses in AI and machine learning, Python, Java, DSA, SQL, Power BI and data analytics, taught after college hours.
        </p>
        <div className="cta up" style={{ '--i': 3 }}>
          <a className="btn" href="#register">Register now</a>
          <a className="btn ghost" href="#courses">Explore courses</a>
        </div>
      </header>

      <section id="courses">
        <div className="head reveal">
          <h2>Seven courses. One goal: get you hired.</h2>
          <p className="sub">AI and machine learning leads the way. Every course is taught live with hands-on practice.</p>
        </div>
        <div className="grid">
          {COURSES.map((c) => <CourseCard key={c.name} c={c} onEnroll={enroll} />)}
        </div>
      </section>

      <section id="why">
        <div className="head reveal"><h2>Learning that fits your day.</h2></div>
        <div className="rows">
          {WHY.map((w) => (
            <div className="row reveal" key={w.t}><h3>{w.t}</h3><p>{w.d}</p></div>
          ))}
        </div>
      </section>

      <section id="register">
        <div className="reg">
          <div className="head reveal">
            <h2>Reserve your seat.</h2>
            <p className="sub">Share your details and our team will contact you with batch timings and the next steps.</p>
          </div>
          <RegisterForm course={course} setCourse={setCourse} />
        </div>
      </section>

      <footer>© {new Date().getFullYear()} Append Skills. Hands-on evening classes for college students.</footer>
    </>
  );
}
