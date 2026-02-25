import React, { useState } from 'react';
import Connect from './components/Connect';
import Dashboard from './components/Dashboard';

function App() {
  const [dbUrl, setDbUrl] = useState(localStorage.getItem('db_url') || null);

  const handleConnect = (url) => {
    localStorage.setItem('db_url', url);
    setDbUrl(url);
  };

  const handleDisconnect = () => {
    localStorage.removeItem('db_url');
    setDbUrl(null);
  };

  if (!dbUrl) {
    return <Connect onConnect={handleConnect} />;
  }

  return <Dashboard dbUrl={dbUrl} onDisconnect={handleDisconnect} />;
}

export default App;
