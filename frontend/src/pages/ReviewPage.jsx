import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { createStudySession, getDeck } from '../lib/api';

/**
 * Runs the card-by-card review flow for a deck.
 *
 * @returns {JSX.Element} The deck review page.
 */
function ReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deck, setDeck] = useState(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [sessionRecorded, setSessionRecorded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDeck();
  }, [id]);

  /**
   * Loads the deck selected for review and redirects if it cannot be reviewed.
   *
   * @returns {Promise<void>} Resolves after the deck request completes.
   */
  const loadDeck = async () => {
    try {
      const response = await getDeck(id);
      if (response.data.cards.length === 0) {
        alert('This deck has no cards to review');
        navigate(`/decks/${id}`);
        return;
      }
      setDeck(response.data);
    } catch (error) {
      console.error('Error loading deck:', error);
      alert('Failed to load deck');
      navigate('/decks');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Toggles the current review card between question and answer faces.
   *
   * @returns {void}
   */
  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  /**
   * Advances to the next card or records review completion at the end.
   *
   * @returns {Promise<void>} Resolves after navigation or completion handling.
   */
  const handleNext = async () => {
    if (currentCardIndex < deck.cards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setIsFlipped(false);
      return;
    }

    if (!sessionRecorded) {
      const recorded = await recordStudySession();
      if (!recorded) return;
      setSessionRecorded(true);
    }

    if (window.confirm('You have reviewed all cards! Return to deck?')) {
      navigate(`/decks/${id}`);
    }
  };

  /**
   * Persists review completion before the user leaves the final card.
   *
   * @returns {Promise<boolean>} Whether the session was recorded successfully.
   */
  const recordStudySession = async () => {
    setIsFinishing(true);
    try {
      await createStudySession(id, deck.cards.length);
      return true;
    } catch (error) {
      console.error('Error recording study session:', error);
      alert('Finished review, but failed to record your study session. Please try again.');
      return false;
    } finally {
      setIsFinishing(false);
    }
  };

  if (loading) return <Layout><p>Loading...</p></Layout>;
  if (!deck || deck.cards.length === 0) return <Layout><p>No cards to review</p></Layout>;

  const currentCard = deck.cards[currentCardIndex];

  return (
    <Layout>
      <div className="text-center mb-2">
        <h1 className="page-title">{deck.name}</h1>
        <p className="text-secondary">
          Card {currentCardIndex + 1} of {deck.cards.length}
        </p>
      </div>

      <div className="flashcard-container">
        <div
          className={`flashcard ${isFlipped ? 'flipped' : ''}`}
          onClick={handleFlip}
        >
          <div className="flashcard-face flashcard-front">
            <div className="flashcard-text">{currentCard.question}</div>
          </div>
          <div className="flashcard-face flashcard-back">
            <div className="flashcard-text">{currentCard.answer}</div>
          </div>
        </div>
      </div>

      <div className="text-center mt-2">
        <p className="text-secondary mb-1">
          {isFlipped ? 'Click card to show question' : 'Click card to reveal answer'}
        </p>
        <button
          className="btn btn-primary btn-large"
          onClick={handleNext}
          disabled={isFinishing}
        >
          {currentCardIndex < deck.cards.length - 1
            ? 'Next Card'
            : isFinishing
              ? 'Finishing...'
              : 'Finish Review'}
        </button>
      </div>
    </Layout>
  );
}

export default ReviewPage;
