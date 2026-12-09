export const COURSES = [
  'AI & Machine Learning', 'Python', 'Java', 'Data Structures & Algorithms',
  'SQL', 'Power BI', 'Data Analytics',
];
const PHONE = /^[6-9]\d{9}$/;
const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v) => String(v ?? '').trim().replace(/\s+/g, ' ');

export function validate(body = {}) {
  const data = {
    name: clean(body.name),
    course: clean(body.course),
    mobile: clean(body.mobile).replace(/\D/g, ''),
    altMobile: clean(body.altMobile).replace(/\D/g, ''),
    email: clean(body.email).toLowerCase(),
    college: clean(body.college),
  };
  const errors = [];
  if (data.name.length < 2 || data.name.length > 100) errors.push('Enter your full name');
  if (!COURSES.includes(data.course)) errors.push('Choose a valid course');
  if (!PHONE.test(data.mobile)) errors.push('Enter a valid 10-digit mobile number');
  if (!PHONE.test(data.altMobile)) errors.push('Enter a valid 10-digit alternative mobile number');
  if (!MAIL.test(data.email) || data.email.length > 150) errors.push('Enter a valid email address');
  if (data.college.length < 2 || data.college.length > 150) errors.push('Enter your college name');
  return { errors, data };
}
