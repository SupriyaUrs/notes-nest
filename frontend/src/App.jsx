import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import AddNote from './pages/AddNote';
import EditNote from './pages/EditNote';
import ViewNote from './pages/ViewNote';
import NotFound from './pages/NotFound';

function AppContent() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="app-wrapper">
      {/* Navbar visible on all pages */}
      <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      
      {/* Route matching */}
      <main className="main-content">
        <Routes>
          <Route 
            path="/" 
            element={<Home searchQuery={searchQuery} setSearchQuery={setSearchQuery} />} 
          />
          <Route path="/add" element={<AddNote />} />
          <Route path="/edit/:id" element={<EditNote />} />
          <Route path="/note/:id" element={<ViewNote />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      
      <style>{`
        .app-wrapper {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .main-content {
          flex: 1;
        }
      `}</style>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <NotificationProvider>
        <Router>
          <AppContent />
        </Router>
      </NotificationProvider>
    </ThemeProvider>
  );
}

export default App;
