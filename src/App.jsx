import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { SpeedInsights } from '@vercel/speed-insights/react';
import Home from './pages/Home';
import Simulator from './pages/Simulator';
import { HardDrive, Activity, Moon, Sun, Menu, X } from 'lucide-react';
import { Button } from './components/ui/button';

const Sidebar = ({ isOpen, setIsOpen, darkMode, toggleDarkMode }) => {
  const location = useLocation();

  const navLinks = [
    { name: 'Dashboard', path: '/', icon: <HardDrive size={20} /> },
    { name: 'Simulator', path: '/simulator', icon: <Activity size={20} /> },
  ];

  return (
    <div className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-card border-r transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex h-16 items-center justify-between px-4 border-b">
        <div className="flex items-center gap-2 font-bold text-xl text-primary">
          <HardDrive className="text-emerald-500" />
          <span>DiskVis</span>
        </div>
        <button className="md:hidden text-muted-foreground" onClick={() => setIsOpen(false)}>
          <X size={24} />
        </button>
      </div>
      
      <nav className="p-4 space-y-2">
        {navLinks.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.name}
              to={link.path}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setIsOpen(false)}
            >
              {link.icon}
              {link.name}
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-4 left-0 right-0 px-4">
        <Button variant="outline" className="w-full justify-start gap-2" onClick={toggleDarkMode}>
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          {darkMode ? 'Light Mode' : 'Dark Mode'}
        </Button>
      </div>
    </div>
  );
};

const Layout = ({ children, presentationMode }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {!presentationMode && (
        <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} darkMode={darkMode} toggleDarkMode={() => setDarkMode(!darkMode)} />
      )}
      
      <div className="flex flex-1 flex-col overflow-hidden">
        {!presentationMode && (
          <header className="flex h-16 items-center border-b px-4 md:hidden">
            <button className="text-muted-foreground" onClick={() => setIsSidebarOpen(true)}>
              <Menu size={24} />
            </button>
          </header>
        )}
        
        <main className={`flex-1 overflow-auto ${presentationMode ? 'p-2' : 'p-4 md:p-8'} transition-all`}>
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  const [presentationMode, setPresentationMode] = useState(false);

  return (
    <Router>
      <Layout presentationMode={presentationMode}>
        <Routes>
          <Route path="/" element={<Home setPresentationMode={setPresentationMode} />} />
          <Route path="/simulator" element={<Simulator presentationMode={presentationMode} setPresentationMode={setPresentationMode} />} />
        </Routes>
      </Layout>
      <Toaster position="bottom-right" />
      <SpeedInsights />
    </Router>
  );
}

export default App;
