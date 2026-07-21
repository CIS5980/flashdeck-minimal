import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { getDashboardStats, getDecks } from '../lib/api';

/**
 * Shows deck totals, recent activity, and quick access to available decks.
 *
 * @returns {JSX.Element} The dashboard page.
 */
function DashboardPage() {
  const navigate = useNavigate();
  const [decks, setDecks] = useState([]);
  const [stats, setStats] = useState({ deckCount: 0, cardCount: 0, activity: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDecks();
  }, []);

  /**
   * Loads dashboard decks and statistics, falling back to deck summaries for totals.
   *
   * @returns {Promise<void>} Resolves after dashboard data loading completes.
   */
  const loadDecks = async () => {
    try {
      const decksResponse = await getDecks();
      const allDecks = decksResponse.data;
      setDecks(allDecks.slice(0, 4));

      try {
        const statsResponse = await getDashboardStats();
        const dashboardStats = statsResponse.data;
        setStats({
          deckCount: dashboardStats.deck_count,
          cardCount: dashboardStats.card_count,
          activity: dashboardStats.activity,
        });
      } catch (statsError) {
        console.error('Error loading dashboard stats:', statsError);
        const totalCards = allDecks.reduce((sum, deck) => sum + deck.card_count, 0);
        setStats({
          deckCount: allDecks.length,
          cardCount: totalCards,
          activity: [],
        });
      }
    } catch (error) {
      console.error('Error loading decks:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Maps reviewed-card counts to dashboard heatmap intensity classes.
   *
   * @param {number} cardsReviewed Number of cards reviewed in a week.
   * @returns {string} CSS class list for the heatmap cell.
   */
  const getActivityClassName = (cardsReviewed) => {
    if (cardsReviewed >= 10) return 'heatmap-cell high';
    if (cardsReviewed >= 5) return 'heatmap-cell medium';
    if (cardsReviewed > 0) return 'heatmap-cell low';
    return 'heatmap-cell';
  };

  return (
    <Layout>
      <div className="dashboard-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Decks</div>
          <div className="stat-value">{stats.deckCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Cards</div>
          <div className="stat-value">{stats.cardCount}</div>
        </div>
        <div className="stat-card heatmap-container">
          <div className="stat-label mb-1">Activity</div>
          <div className="heatmap-grid">
            {stats.activity.map((week) => (
              <div
                key={week.date}
                className={getActivityClassName(week.cards_reviewed)}
                title={`Week of ${week.date}: ${week.cards_reviewed} cards reviewed`}
              ></div>
            ))}
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <h2 className="section-title">Quick Start</h2>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/decks')}
        >
          Create New Deck
        </button>
      </div>

      <div className="section">
        <div className="section-header">
          <h2 className="section-title">Your Decks</h2>
        </div>
        {loading ? (
          <p>Loading...</p>
        ) : decks.length > 0 ? (
          <div className="grid grid-4">
            {decks.map((deck) => (
              <div
                key={deck.id}
                className="deck-card"
                onClick={() => navigate(`/decks/${deck.id}`)}
              >
                <h3 className="deck-name">{deck.name}</h3>
                <p className="deck-description">
                  {deck.description || 'No description'}
                </p>
                <div className="deck-meta">
                  <span>{deck.card_count} cards</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p className="empty-state-title">No decks yet</p>
            <p className="empty-state-description">
              Create your first deck to get started!
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default DashboardPage;
