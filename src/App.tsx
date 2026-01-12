import { useState } from 'react';
import LoginPage from './pages/LoginPage';
import SearchPage from './pages/SearchPage';

function App() {
  const [accessToken, setAccessToken] = useState<string | null>(null);

  if (!accessToken) {
    return <LoginPage onLogin={setAccessToken} />;
  }

  return <SearchPage accessToken={accessToken} />;
}

export default App;