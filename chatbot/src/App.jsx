import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ThemeProvider from './theme/ThemeProvider.jsx';
import Navbar from './components/Navbar.jsx';
import Home from './components/Home.jsx';
import Login from './components/Login.jsx';
import Chat, { ChatPage } from './components/Chat.jsx';
import About from './components/About.jsx';
import Help from './components/Help.jsx';
import Settings from './components/Settings.jsx';
import Dashboard from './components/Dashboard.jsx';
import NotFound from './components/NotFound.jsx';
import { clearUser, loadUser, saveUser } from './lib/storage.js';

const App = () => {
  const [user, setUser] = useState(loadUser);

  const handleLogin = (nextUser) => {
    saveUser(nextUser);
    setUser(nextUser);
  };

  const handleLogout = () => {
    clearUser();
    setUser(null);
  };

  return (
    <ThemeProvider>
      <Router>
        <div className="app">
          <Navbar user={user} onLogout={handleLogout} />

          <main className="app-main">
            <Routes>
              <Route path="/" element={<Home user={user} />} />
              <Route
                path="/login"
                element={<Login user={user} onLogin={handleLogin} onLogout={handleLogout} />}
              />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/about" element={<About />} />
              <Route path="/help" element={<Help />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          <footer className="app-footer">
            Built with React, Express, Gemini AI &amp; OpenWeather.
          </footer>
        </div>
      </Router>
    </ThemeProvider>
  );
};

export default App;
