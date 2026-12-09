import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import Admin from './admin/Admin.jsx';
import './styles.css';

const isAdminRoute = () => window.location.hash.startsWith('#/admin');

function Root() {
  const [admin, setAdmin] = useState(isAdminRoute());
  useEffect(() => {
    const onChange = () => setAdmin(isAdminRoute());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return admin ? <Admin /> : <App />;
}

createRoot(document.getElementById('root')).render(<Root />);
