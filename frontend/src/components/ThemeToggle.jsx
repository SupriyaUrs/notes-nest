import React from 'react';
import { IoSunnyOutline, IoMoonOutline } from 'react-icons/io5';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="btn-icon theme-toggle-btn"
      aria-label="Toggle dark mode"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <IoSunnyOutline size={20} style={{ color: 'var(--color-yellow)' }} />
      ) : (
        <IoMoonOutline size={20} style={{ color: 'var(--text-secondary)' }} />
      )}
      <style>{`
        .theme-toggle-btn {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: var(--bg-input);
          border: 1px solid var(--border-color);
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .theme-toggle-btn:hover {
          transform: rotate(15deg) scale(1.05);
          background: var(--border-color);
        }
      `}</style>
    </button>
  );
};

export default ThemeToggle;
