//import React from 'react'
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import './Header.css';
import logo from '../assets/Logo-white-text.png';
import { useStateContext } from '../Contexts/ContextProvider';
const Header = () => {
   const navigate = useNavigate();
  // State für das Menü: true = offen, false = zu
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Funktion zum Umschalten
  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  // Funktion zum Schließen (beim Klick auf Links)
  const closeMenu = () => {
    setMenuOpen(false);
  };

  // Funktion zum Umschalten des Dropdowns
  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  // Funktion zum Logout
  const handleLogout = () => {
    
    setDropdownOpen(false);
    setUser(null);
    navigate('/login');
    console.log('Logout clicked');
    console.log(user);
    
    // Add logout logic here
  };
   const {user, setUser} = useStateContext();
  return (
    <div><nav>
      <div className="navbar">
        <div className="nav-container">
          <div className='logo-hamburger'>
            <div className="brand">
              <img className="brand-logo" src={logo} alt="Car Live Statistics" />
            </div>
            {/* Hamburger Icon (Klickbar) */}
            <div
              className={`hamburger-lines ${menuOpen ? 'open' : ''}`}
              onClick={toggleMenu}
            >
              <span className="line line1"></span>
              <span className="line line2"></span>
              <span className="line line3"></span>
            </div>
          </div>
          <div className='user-section'>
            {/* User Avatar Icon */}
           { user && <Link
              to="/profile-edit"
              className="logo"
              onClick={closeMenu}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </Link>}
            {!user &&<Link
              to="/login"
              className="logo"
              onClick={closeMenu}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </Link>}
            <div className="dropdown-container">
              <button className="logged-in-button" onClick={user ? toggleDropdown :()=>{navigate('/register')}} >
                {user ?`Logged in: ${user}`:'Register'}
              </button>
              {dropdownOpen && (
                <div className="dropdown-menu">
                  <button className="dropdown-item" onClick={handleLogout}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                      <polyline points="16 17 21 12 16 7"></polyline>
                      <line x1="21" y1="12" x2="9" y2="12"></line>
                    </svg>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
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