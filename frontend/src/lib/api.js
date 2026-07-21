/** @file Frontend API client for calls to the FastAPI backend. */

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');

/**
 * Sends an API request and normalizes JSON and empty responses.
 *
 * @param {string} path API path relative to the configured base URL.
 * @param {RequestInit} [options={}] Fetch options for the request.
 * @returns {Promise<{data: unknown}>} Normalized response payload.
 */
const request = async (path, options = {}) => {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return { data: null };
  }

  return { data: await response.json() };
};

// Decks API
/** @returns {Promise<{data: unknown}>} Dashboard totals and activity. */
export const getDashboardStats = () => request('/dashboard/stats');

/** @returns {Promise<{data: unknown}>} All deck summaries. */
export const getDecks = () => request('/decks');

/**
 * @param {number|string} id Deck id.
 * @returns {Promise<{data: unknown}>} Deck details with cards.
 */
export const getDeck = (id) => request(`/decks/${id}`);

/**
 * @param {{name: string, description?: string}} data Deck fields.
 * @returns {Promise<{data: unknown}>} Created deck.
 */
export const createDeck = (data) => request('/decks', {
  method: 'POST',
  body: JSON.stringify(data),
});

/**
 * @param {number|string} id Deck id.
 * @param {{name: string, description?: string}} data Replacement deck fields.
 * @returns {Promise<{data: unknown}>} Updated deck.
 */
export const updateDeck = (id, data) => request(`/decks/${id}`, {
  method: 'PUT',
  body: JSON.stringify(data),
});

/**
 * @param {number|string} id Deck id.
 * @returns {Promise<{data: null}>} Empty response when deletion succeeds.
 */
export const deleteDeck = (id) => request(`/decks/${id}`, {
  method: 'DELETE',
});

/**
 * @param {number|string} deckId Reviewed deck id.
 * @param {number} cardsReviewed Number of cards shown during the review.
 * @returns {Promise<{data: unknown}>} Created study-session record.
 */
export const createStudySession = (deckId, cardsReviewed) => request(`/decks/${deckId}/study-sessions`, {
  method: 'POST',
  body: JSON.stringify({ cards_reviewed: cardsReviewed }),
});

// Cards API
/**
 * @param {number|string} id Card id.
 * @returns {Promise<{data: unknown}>} Card details.
 */
export const getCard = (id) => request(`/cards/${id}`);

/**
 * @param {number|string} deckId Owning deck id.
 * @param {{question: string, answer: string}} data Card fields.
 * @returns {Promise<{data: unknown}>} Created card.
 */
export const createCard = (deckId, data) => request(`/decks/${deckId}/cards`, {
  method: 'POST',
  body: JSON.stringify(data),
});

/**
 * @param {number|string} id Card id.
 * @param {{question: string, answer: string}} data Replacement card fields.
 * @returns {Promise<{data: unknown}>} Updated card.
 */
export const updateCard = (id, data) => request(`/cards/${id}`, {
  method: 'PUT',
  body: JSON.stringify(data),
});

/**
 * @param {number|string} id Card id.
 * @returns {Promise<{data: null}>} Empty response when deletion succeeds.
 */
export const deleteCard = (id) => request(`/cards/${id}`, {
  method: 'DELETE',
});
