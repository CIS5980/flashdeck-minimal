import React from 'react';
import { Link } from "react-router-dom";
import { ArrowRightIcon, BoltIcon, ChartBarIcon, ClockIcon } from "@heroicons/react/24/outline";

/**
 * Renders the public landing page and routes entry actions to the app.
 *
 * @returns {JSX.Element} The public landing page.
 */
function LandingPage() {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <nav className="landing-nav">
          <Link to="/" className="logo">
            <span className="logo-icon">FD</span>
            <span>Flash Deck</span>
          </Link>
          <div className="nav-actions">
            <Link to="/decks" className="btn btn-secondary">
              Browse decks
            </Link>
            <Link to="/dashboard" className="btn btn-primary">
              Open dashboard
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-content">
            <span className="hero-badge">
              Simple flashcard review
            </span>
            <h1 className="hero-title">
              Build decks. Add cards. Review at your own pace.
            </h1>
            <p className="hero-description">
              Turn notes, terms, and tricky ideas into focused review sessions. Build custom decks, keep your cards
              organized, and practice what matters with a simple flip-card flow.
            </p>
            <div className="hero-actions">
              <Link to="/dashboard" className="btn btn-primary">
                Open dashboard <ArrowRightIcon style={{ width: '1rem', height: '1rem' }} />
              </Link>
              <a href="#features" className="btn btn-secondary">
                Explore features <ArrowRightIcon style={{ width: '1rem', height: '1rem' }} />
              </a>
            </div>
            <div className="stats-grid">
              {[
                { label: "Dashboard", value: "Stats" },
                { label: "Decks", value: "CRUD" },
                { label: "Cards", value: "CRUD" },
                { label: "Review", value: "Flip" }
              ].map((stat) => (
                <div key={stat.label} className="stat-card">
                  <div className="stat-label">{stat.label}</div>
                  <div className="stat-value">{stat.value}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex relative">
            <div className="card" style={{ width: '100%' }}>
              <div className="space-y-4 p-8">
                <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p className="text-xs" style={{ color: '#64748b' }}>Deck overview</p>
                    <p className="text-3xl font-bold">Cards saved</p>
                  </div>
                  <span className="rounded-full px-4 py-2 text-xs font-semibold" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--brand-600)' }}>
                    Live
                  </span>
                </div>
                <div className="card" style={{ background: '#f8fafc' }}>
                  <p className="text-sm" style={{ color: '#64748b' }}>Review mode</p>
                  <p className="text-3xl font-bold">Question to answer</p>
                  <div className="mt-4" style={{ height: '0.5rem', borderRadius: '9999px', background: '#e2e8f0' }}>
                    <div style={{ height: '0.5rem', borderRadius: '9999px', width: '78%', background: 'linear-gradient(to right, var(--brand-400), var(--brand-600))' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="features-section">
          {[
            {
              icon: BoltIcon,
              title: "Deck management",
              body: "Create, edit, and delete custom decks with descriptions and a dashboard summary."
            },
            {
              icon: ChartBarIcon,
              title: "Card workflow",
              body: "Add, update, and remove question-and-answer cards without leaving the deck view."
            },
            {
              icon: ClockIcon,
              title: "Flip-card review",
              body: "Study one card at a time, reveal the answer with a flip animation, and move through the deck."
            }
          ].map((feature) => (
            <div key={feature.title} className="feature-card">
              <feature.icon className="feature-icon" />
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="landing-footer">
        <div className="footer-content">
          <p>&copy; {new Date().getFullYear()} Flash Deck. Stay curious.</p>
          <div className="footer-links">
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/decks">All decks</Link>
            <a href="#features">Features</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
