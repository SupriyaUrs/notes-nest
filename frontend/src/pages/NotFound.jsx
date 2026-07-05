import React from 'react';
import { Link } from 'react-router-dom';
import { IoHomeOutline } from 'react-icons/io5';

const NotFound = () => {
  return (
    <div className="container error-page-container">
      <div className="glass error-card animate-fade-in">
        <div className="error-illustration">
          <svg viewBox="0 0 200 200" width="160" height="160">
            <circle cx="100" cy="100" r="80" fill="var(--border-color)" opacity="0.3" />
            <text x="50%" y="105" fontSize="64" fontWeight="800" textAnchor="middle" fill="var(--color-rose)" fontFamily="var(--font-display)">404</text>
            <path d="M70 140 Q100 120 130 140" stroke="var(--color-rose)" strokeWidth="5" strokeLinecap="round" fill="none" />
            <circle cx="75" cy="80" r="6" fill="var(--text-secondary)" />
            <circle cx="125" cy="80" r="6" fill="var(--text-secondary)" />
          </svg>
        </div>
        <h1>Lost in the Clouds?</h1>
        <p>
          The page you are looking for might have been deleted, had its name changed, or is temporarily unavailable. Let's get you back track!
        </p>
        <Link to="/" className="btn btn-primary">
          <IoHomeOutline size={18} />
          <span>Return to Dashboard</span>
        </Link>
      </div>

      <style>{`
        .error-page-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: calc(100vh - 120px);
          padding-top: 2rem;
          padding-bottom: 2rem;
        }

        .error-card {
          max-width: 500px;
          width: 100%;
          border-radius: 24px;
          padding: 3.5rem 2rem;
          text-align: center;
          box-shadow: var(--shadow-lg);
          border-top: 6px solid var(--color-rose);
        }

        .error-illustration {
          margin-bottom: 1.5rem;
          animation: wiggle 3s ease-in-out infinite;
        }

        .error-card h1 {
          font-size: 1.85rem;
          margin-bottom: 0.75rem;
        }

        .error-card p {
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 2rem;
          font-size: 0.95rem;
        }

        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-3deg); }
          75% { transform: rotate(3deg); }
        }
      `}</style>
    </div>
  );
};

export default NotFound;
