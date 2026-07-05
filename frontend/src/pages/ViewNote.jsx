import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { IoArrowBackOutline, IoCreateOutline, IoPin, IoPinOutline, IoTrashOutline, IoCalendarOutline, IoGridOutline } from 'react-icons/io5';
import noteService from '../services/api';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal';
import { useNotification } from '../context/NotificationContext';

const ViewNote = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useNotification();

  // State
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const fetchNoteDetails = async () => {
    try {
      setLoading(true);
      const data = await noteService.getNoteById(id);
      setNote(data);
    } catch (error) {
      console.error('Error fetching note details:', error);
      showToast('Note not found or connection failed.', 'error');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNoteDetails();
  }, [id]);

  // Handle Pin Toggle
  const handlePinToggle = async () => {
    if (!note) return;
    try {
      const updatedNote = await noteService.togglePin(note._id);
      setNote(updatedNote);
      showToast(updatedNote.pinned ? 'Note pinned to top!' : 'Note unpinned.', 'success');
    } catch (error) {
      showToast('Could not pin note.', 'error');
    }
  };

  // Handle Delete Click
  const handleDeleteConfirm = async () => {
    if (!note) return;
    try {
      await noteService.deleteNote(note._id);
      showToast('Note deleted successfully', 'success');
      navigate('/');
    } catch (error) {
      showToast('Failed to delete note.', 'error');
    }
  };

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="container view-page-container">
        <div className="glass loading-card">
          <div className="spinner"></div>
          <p>Loading note content...</p>
        </div>
        <style>{`
          .loading-card {
            border-radius: 20px;
            padding: 5rem;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 1.5rem;
            text-align: center;
          }
          .spinner {
            width: 48px;
            height: 48px;
            border: 4px solid var(--border-color);
            border-top: 4px solid var(--color-lavender);
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!note) return null;

  const isEdited = new Date(note.updatedAt) - new Date(note.createdAt) > 2000;

  return (
    <div className="container view-page-container">
      <div className="view-header">
        <Link to="/" className="btn-back">
          <IoArrowBackOutline size={20} />
          <span>Dashboard</span>
        </Link>
        
        <div className="view-header-actions">
          <button 
            onClick={handlePinToggle}
            className={`btn btn-secondary action-btn-pin ${note.pinned ? 'active' : ''}`}
            title={note.pinned ? "Unpin note" : "Pin note"}
          >
            {note.pinned ? <IoPin size={18} /> : <IoPinOutline size={18} />}
            <span>{note.pinned ? 'Pinned' : 'Pin'}</span>
          </button>
          
          <Link to={`/edit/${note._id}`} className="btn btn-secondary action-btn-edit" title="Edit note">
            <IoCreateOutline size={18} />
            <span>Edit</span>
          </Link>
          
          <button 
            onClick={() => setDeleteModalOpen(true)}
            className="btn btn-danger action-btn-delete"
            title="Delete note"
          >
            <IoTrashOutline size={18} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <div 
        className="glass view-card animate-fade-in"
        style={{ borderTop: `6px solid ${note.color}` }}
      >
        <div className="view-card-meta-row">
          <div className="meta-badge-group">
            <span className="category-badge-lg">
              <IoGridOutline size={12} />
              {note.category}
            </span>
            <span className={`priority-badge priority-${note.priority.toLowerCase()}`}>
              Priority: {note.priority}
            </span>
          </div>

          <div className="view-timestamps">
            <div className="timestamp-item">
              <IoCalendarOutline size={14} />
              <span>Created: {formatDate(note.createdAt)}</span>
            </div>
            {isEdited && (
              <div className="timestamp-item updated">
                <IoCalendarOutline size={14} />
                <span>Modified: {formatDate(note.updatedAt)}</span>
              </div>
            )}
          </div>
        </div>

        <h1 className="view-title">{note.title}</h1>
        
        <div className="view-content-body">
          {note.description}
        </div>
      </div>

      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        noteTitle={note.title}
      />

      <style>{`
        .view-page-container {
          padding-top: 2rem;
          padding-bottom: 4rem;
          max-width: 860px;
        }

        .view-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .view-header-actions {
          display: flex;
          gap: 0.5rem;
        }

        .view-header-actions .btn {
          padding: 0.5rem 1rem;
          border-radius: 12px;
          font-size: 0.85rem;
        }

        .action-btn-pin.active {
          color: var(--color-lavender);
          border-color: var(--color-lavender);
          background: rgba(203, 166, 247, 0.1);
        }

        .view-card {
          border-radius: 24px;
          padding: 2.5rem;
          box-shadow: var(--shadow-lg);
        }

        .view-card-meta-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 2rem;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid var(--border-color);
          gap: 1.5rem;
          flex-wrap: wrap;
        }

        .meta-badge-group {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        .category-badge-lg {
          background-color: rgba(203, 166, 247, 0.12);
          color: var(--color-lavender);
          padding: 0.35rem 0.85rem;
          border-radius: 10px;
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.3px;
          text-transform: uppercase;
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
        }

        .priority-badge {
          padding: 0.35rem 0.85rem;
          border-radius: 10px;
          font-size: 0.8rem;
          font-weight: 700;
          color: #1e1e2e;
        }

        .priority-badge.priority-low { background-color: var(--priority-low); }
        .priority-badge.priority-medium { background-color: var(--priority-medium); }
        .priority-badge.priority-high { background-color: var(--priority-high); }

        .view-timestamps {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .timestamp-item {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .timestamp-item.updated {
          color: var(--color-blue);
        }

        .view-title {
          font-size: 2.25rem;
          font-weight: 800;
          line-height: 1.2;
          margin-bottom: 1.5rem;
          font-family: var(--font-display);
        }

        .view-content-body {
          font-size: 1.05rem;
          line-height: 1.7;
          color: var(--text-primary);
          white-space: pre-wrap; /* Keeps newlines and spaces */
        }

        .btn-back {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
          font-weight: 500;
          font-size: 0.9rem;
          transition: transform 0.2s, color 0.2s;
        }

        .btn-back:hover {
          color: var(--text-primary);
          transform: translateX(-4px);
        }

        @media (max-width: 600px) {
          .view-card {
            padding: 1.5rem;
          }
          .view-title {
            font-size: 1.75rem;
          }
          .view-card-meta-row {
            flex-direction: column;
            gap: 1rem;
          }
          .view-header-actions span {
            display: none; /* Hide button text to fit small screen widths */
          }
          .view-header-actions .btn {
            padding: 0.5rem;
            border-radius: 50%;
          }
        }
      `}</style>
    </div>
  );
};

export default ViewNote;
