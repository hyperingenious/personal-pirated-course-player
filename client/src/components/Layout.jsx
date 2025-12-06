import { Link, useLocation } from 'react-router-dom';
import { Home, PlayCircle, Sparkles } from 'lucide-react';
import './Layout.css';

function Layout({ children }) {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="layout">
      <header className="header">
        <Link to="/" className="logo">
          <div className="logo-icon">
            <PlayCircle size={28} />
            <Sparkles className="sparkle" size={12} />
          </div>
          <span className="logo-text">CourseFlow</span>
        </Link>
        
        {!isHome && (
          <Link to="/" className="home-btn">
            <Home size={18} />
            <span>Home</span>
          </Link>
        )}
      </header>
      
      <main className="main">
        {children}
      </main>
      
      <footer className="footer">
        <p>Made with ♥ for learning</p>
      </footer>
    </div>
  );
}

export default Layout;

