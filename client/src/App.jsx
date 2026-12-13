import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import PaperVault from './components/PaperVault';
import ChatBot from './components/ChatBot';

function App() {
  return (
    <Router>
      <div className="min-h-screen relative">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<PaperVault />} />
        </Routes>
        <ChatBot />
      </div>
    </Router>
  );
}

export default App;
