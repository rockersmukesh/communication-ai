import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LevelPage from './pages/LevelPage';
import ConversationPage from './pages/ConversationPage';
import ReportPage from './pages/ReportPage';

export const App: React.FC = () => {
  // Ensure theme class is applied on initial load
  useEffect(() => {
    const root = window.document.documentElement;
    const storedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (storedTheme === 'dark' || (!storedTheme && systemPrefersDark)) {
      root.classList.add('dark');
    } else {
      // Default to dark mode for premium SaaS prototype look
      root.classList.add('dark');
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/level" element={<LevelPage />} />
        <Route path="/conversation" element={<ConversationPage />} />
        <Route path="/report/:sessionId" element={<ReportPage />} />
      </Routes>
    </Router>
  );
};

export default App;
