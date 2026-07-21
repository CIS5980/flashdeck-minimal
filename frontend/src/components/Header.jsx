import React, { useEffect, useState } from 'react';
import { getDashboardStats } from '../lib/api';

/**
 * Renders the top application header with branding and the current streak.
 *
 * @returns {JSX.Element} The shared application header.
 */
function Header() {
  const [currentStreak, setCurrentStreak] = useState(0);

  useEffect(() => {
    loadCurrentStreak();
  }, []);

  /**
   * Fetches the current streak and stores it for display in the header.
   *
   * @returns {Promise<void>} Resolves after the streak request completes.
   */
  const loadCurrentStreak = async () => {
    try {
      const response = await getDashboardStats();
      setCurrentStreak(response.data.current_streak);
    } catch (error) {
      console.error('Error loading streak:', error);
    }
  };

  return (
    <header className="header">
      <div className="header-logo">Flash Deck</div>
      <div className="header-right">
        <span className="streak-display">STREAK : {currentStreak}</span>
      </div>
    </header>
  );
}

export default Header;
