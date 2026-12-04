import { useCallback, useState } from 'react';
import { getStoredUser } from './api';
import LoginPage from './LoginPage';
import Dashboard from './Dashboard';

export default function App() {
  // Stay logged in after a page refresh. The tokens are checked on the first API call.
  const [user, setUser] = useState(getStoredUser);
  const [notice, setNotice] = useState('');

  const handleSessionExpired = useCallback((message) => {
    setNotice(message);
    setUser(null);
  }, []);

  if (!user) {
    return (
      <>
        {notice && <div className="banner">{notice}</div>}
        <LoginPage onLogin={(u) => { setNotice(''); setUser(u); }} />
      </>
    );
  }

  return (
    <Dashboard
      user={user}
      onLogout={() => setUser(null)}
      onSessionExpired={handleSessionExpired}
    />
  );
}
