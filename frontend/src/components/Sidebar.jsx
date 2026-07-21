import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Renders the primary app navigation and marks the active section.
 *
 * @returns {JSX.Element} The shared sidebar navigation.
 */
function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  /**
   * Checks whether the current route exactly matches a sidebar link.
   *
   * @param {string} path Route path to compare with the current location.
   * @returns {boolean} Whether the route is active.
   */
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sidebar">
      <button
        className={`nav-button ${isActive('/dashboard') ? 'active' : ''}`}
        onClick={() => navigate('/dashboard')}
      >
        Dashboard
      </button>
      <button
        className={`nav-button ${isActive('/decks') ? 'active' : ''}`}
        onClick={() => navigate('/decks')}
      >
        All Decks
      </button>
    </nav>
  );
}

export default Sidebar;
