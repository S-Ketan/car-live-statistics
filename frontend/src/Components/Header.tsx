//import React from 'react'
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';
import logo from '../assets/Logo-white-text.png';
import { useStateContext } from '../Contexts/ContextProvider';
import { API_URL } from '../features/utils';
const Header = () => {
   const navigate = useNavigate();
  // State für das Menü: true = offen, false = zu
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isFetchingUsers, setIsFetchingUsers] = useState(false);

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
    logout();
    setDropdownOpen(false);
    navigate('/login');
  };
  
  const fetchUsersOnce = async () => {
    if (isFetchingUsers || allUsers.length) return;
    try {
      setIsFetchingUsers(true);
      const response = await fetch(`${API_URL}/users`);
      if (!response.ok) {
        throw new Error('Failed to load users');
      }
      const data = await response.json();
      setAllUsers(data);
    } catch (error) {
      console.error('Failed to load users', error);
    } finally {
      setIsFetchingUsers(false);
    }
  };

  const handleSearchChange = async (value: string) => {
    setSearchQuery(value);
    const term = value.trim().toLowerCase();
    if (!term) {
      setSearchResults([]);
      return;
    }

    if (!allUsers.length && !isFetchingUsers) {
      await fetchUsersOnce();
    }

    const filtered = (allUsers || [])
      .filter((u) =>
        (u.name && u.name.toLowerCase().includes(term)) ||
        (u.email && u.email.toLowerCase().includes(term))
      )
      .slice(0, 5);
    setSearchResults(filtered);
  };

  const handleSelectUser = (id: number) => {
    setSearchQuery('');
    setSearchResults([]);
    setDropdownOpen(false);
    closeMenu();
    navigate(`/users/${id}`);
  };

  const { user, logout } = useStateContext();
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
          {user && (
            <div className="nav-search" onMouseEnter={fetchUsersOnce}>
              <input
                type="search"
                placeholder="Search users..."
                value={searchQuery}
                onFocus={fetchUsersOnce}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
              {searchQuery.trim() && (
                <div className="search-results">
                  {isFetchingUsers && <div className="search-result-meta">Loading users...</div>}
                  {!isFetchingUsers && searchResults.length === 0 && (
                    <div className="search-result-meta">No users found</div>
                  )}
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      className="search-result-item"
                      onClick={() => handleSelectUser(item.id)}
                    >
                      <div className="search-result-avatar">{(item.name || item.email || '?').charAt(0).toUpperCase()}</div>
                      <div>
                        <div className="search-result-name">{item.name || 'Unnamed user'}</div>
                        <div className="search-result-email">{item.email}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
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
                {user ?`Logged in: ${user.name}`:'Register'}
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