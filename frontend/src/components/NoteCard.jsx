import React from 'react';
import { Link } from 'react-router-dom';
import { IoPin, IoPinOutline, IoEyeOutline, IoCreateOutline, IoTrashOutline } from 'react-icons/io5';

const NoteCard = ({ note, onPinToggle, onDeleteClick }) => {
  const { _id, title, description, category, color, priority, pinned, createdAt, updatedAt } = note;

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Truncate description helper (or let line-clamp handle it in CSS)
  const truncateText = (text, maxLength) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + '...';
  };

  const isEdited = new Date(updatedAt) - new Date(createdAt) > 2000; // tolerance of 2s

  // Adjust card tint using the note's color
  // We check if the color is hex. If so, we create a transparent overlay.
  const accentStyle = {
    borderTop: `6px solid ${color || 'var(--color-lavender)'}`,
    background: `linear-gradient(135deg, var(--bg-card), ${color}0b)`,
    '--note-color': color || 'var(--color-lavender)',
    '--note-color-glow': `${color || '#cba6f7'}18`,
  };

  return (
    <div className="glass note-card animate-fade-in" style={accentStyle}>
      <div className="card-header">
        <span className="category-badge">{category}</span>
        <div className="card-top-actions">
          <button 
            className={`btn-pin ${pinned ? 'pinned' : ''}`} 
            onClick={() => onPinToggle(_id)}
            title={pinned ? "Unpin note" : "Pin note"}
          >
            {pinned ? <IoPin size={18} /> : <IoPinOutline size={18} />}
          </button>
        </div>
      </div>

      <div className="card-body">
        <h3 className="card-title">{title}</h3>
        <p className="card-description">{truncateText(description, 150)}</p>
      </div>

      <div className="card-footer">
        <div className="card-meta">
          <div className="priority-indicator" title={`Priority: ${priority}`}>
            <span className={`priority-dot priority-${priority.toLowerCase()}`}></span>
            <span className="priority-text">{priority}</span>
          </div>
          <div className="card-date">
            <span>{formatDate(createdAt)}</span>
            {isEdited && <span className="edited-flag" title={`Updated: ${formatDate(updatedAt)}`}>(edited)</span>}
          </div>
        </div>

        <div className="card-actions">
          <Link to={`/note/${_id}`} className="card-btn card-btn-view" title="View details">
            <IoEyeOutline size={16} />
          </Link>
          <Link to={`/edit/${_id}`} className="card-btn card-btn-edit" title="Edit note">
            <IoCreateOutline size={16} />
          </Link>
          <button className="card-btn card-btn-delete" onClick={() => onDeleteClick(note)} title="Delete note">
            <IoTrashOutline size={16} />
          </button>
        </div>
      </div>

      <style>{`
        .note-card {
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 1.25rem;
          height: 250px;
          position: relative;
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
          overflow: hidden;
        }

        .note-card:hover {
          transform: translateY(-5px);
          box-shadow: var(--shadow-lg), 0 8px 24px var(--note-color-glow);
          border-color: var(--note-color);
        }

        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.75rem;
        }

        .category-badge {
          background-color: rgba(203, 166, 247, 0.12);
          color: var(--color-lavender);
          padding: 0.25rem 0.65rem;
          border-radius: 8px;
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.3px;
          text-transform: uppercase;
        }

        .btn-pin {
          background: none;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          border-radius: 50%;
        }

        .btn-pin:hover {
          color: var(--color-lavender);
          background: var(--border-color);
        }

        .btn-pin.pinned {
          color: var(--color-lavender);
          transform: rotate(45deg);
        }

        .card-body {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .card-title {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.3;
          /* Truncate title */
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .card-description {
          font-size: 0.875rem;
          line-height: 1.5;
          color: var(--text-secondary);
          white-space: pre-wrap;
          /* Clamp text to 4 lines */
          display: -webkit-box;
          -webkit-line-clamp: 4;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid var(--border-color);
          padding-top: 0.75rem;
          gap: 0.5rem;
        }

        .card-meta {
          display: flex;
          flex-direction: column;
          gap: 0.2rem;
        }

        .priority-indicator {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }

        .priority-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
        }

        .priority-low { background-color: var(--priority-low); }
        .priority-medium { background-color: var(--priority-medium); }
        .priority-high { background-color: var(--priority-high); }

        .priority-text {
          font-size: 0.75rem;
          font-weight: 500;
          color: var(--text-muted);
        }

        .card-date {
          font-size: 0.75rem;
          color: var(--text-muted);
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .edited-flag {
          font-style: italic;
          opacity: 0.8;
          font-size: 0.7rem;
        }

        .card-actions {
          display: flex;
          gap: 0.35rem;
        }

        .card-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: var(--bg-input);
          color: var(--text-secondary);
          border: 1px solid var(--border-color);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .card-btn:hover {
          color: var(--text-primary);
          background: var(--border-color);
        }

        .card-btn-view:hover {
          color: var(--color-blue);
          border-color: rgba(137, 180, 250, 0.4);
        }

        .card-btn-edit:hover {
          color: var(--color-lavender);
          border-color: rgba(203, 166, 247, 0.4);
        }

        .card-btn-delete:hover {
          color: var(--color-rose);
          border-color: rgba(243, 139, 168, 0.4);
        }
      `}</style>
    </div>
  );
};

export default NoteCard;
