//import React from 'react'
import {useState } from 'react';
import {Link } from 'react-router-dom';
import './Header.css';
const Header = () => {
  // State für das Menü: true = offen, false = zu
  const [menuOpen, setMenuOpen] = useState(false);

  // Funktion zum Umschalten
  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  // Funktion zum Schließen (beim Klick auf Links)
  const closeMenu = () => {
    setMenuOpen(false);
  };
  return (
    <div><nav>
      <div className="navbar">
        <div className="nav-container">

          {/* Hamburger Icon (Klickbar) */}
          <div
            className={`hamburger-lines ${menuOpen ? 'open' : ''}`}
            onClick={toggleMenu}
          >
            <span className="line line1"></span>
            <span className="line line2"></span>
            <span className="line line3"></span>
          </div>

          {/* User Avatar Icon */}
          <Link
            to="/profile-edit"
            className="logo"
            onClick={closeMenu}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </Link>
        </div>
      </div>

      {/* Overlay-Menü */}
      <div className={`menu-items ${menuOpen ? 'open' : ''}`}>
        <li><Link to="/" onClick={closeMenu}>Dashboard</Link></li>
        <li><Link to="/drive" onClick={closeMenu}>Drive</Link></li>
        <li><Link to="/vehicle" onClick={closeMenu}>Vehicle</Link></li>
        <li><Link to="/protocol" onClick={closeMenu}>Protocol</Link></li>
        <li><Link to="/profile-edit" onClick={closeMenu}>Profile Edit</Link></li>
      </div>
    </nav></div>
  )
}

export default Header