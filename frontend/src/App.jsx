import { Routes, Route, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import HomePage from './pages/HomePage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import RestaurantPage from './pages/RestaurantPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import OwnerPage from './pages/OwnerPage.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import { fetchProfile } from './services/api.js';

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('nearbybites_theme') || 'dark');
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem('nearbybites_theme', theme);
  }, [theme]);

  useEffect(() => {
    const token = localStorage.getItem('nearbybites_token');
    if (!token) return;
    fetchProfile()
      .then((response) => setUser(response.data))
      .catch(() => {
        localStorage.removeItem('nearbybites_token');
        setUser(null);
      });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('nearbybites_token');
    setUser(null);
    navigate('/');
  };

  return (
    <div className={`app theme-${theme}`}>
      <Header theme={theme} setTheme={setTheme} user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<HomePage user={user} setUser={setUser} />} />
        <Route path="/auth" element={<AuthPage user={user} setUser={setUser} />} />
        <Route path="/restaurant/:id" element={<RestaurantPage user={user} setUser={setUser} />} />
        <Route path="/dashboard/*" element={<DashboardPage user={user} />} />
        <Route path="/admin" element={<AdminPage user={user} />} />
        <Route path="/owner" element={<OwnerPage user={user} />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;
