import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { IoArrowBackOutline, IoSaveOutline } from 'react-icons/io5';
import noteService from '../services/api';
import { useNotification } from '../context/NotificationContext';

const COLOR_PALETTE = [
  { name: 'Lavender', hex: '#cba6f7' },
  { name: 'Mint', hex: '#a6e3a1' },
  { name: 'Blue', hex: '#89b4fa' },
  { name: 'Yellow', hex: '#f9e2af' },
  { name: 'Rose', hex: '#f38ba8' },
  { name: 'Peach', hex: '#fab387' },
  { name: 'Rosewater', hex: '#f5e0dc' },
];

const EditNote = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useNotification();

  // Loading and edit states
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [selectedColor, setSelectedColor] = useState('#cba6f7');
  const [pinned, setPinned] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  // Fetch existing note details
  useEffect(() => {
    const fetchNoteDetails = async () => {
      try {
        setLoading(true);
        const note = await noteService.getNoteById(id);
        
        setTitle(note.title);
        setDescription(note.description);
        setCategory(note.category);
        setPriority(note.priority);
        setSelectedColor(note.color);
        setPinned(note.pinned);
      } catch (error) {
        console.error('Error fetching note details:', error);
        showToast('Failed to load note details. Redirecting to dashboard...', 'error');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchNoteDetails();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side validations
    const errors = {};
    if (!title.trim()) errors.title = 'Title is required';
    if (!description.trim()) errors.description = 'Description is required';
    if (!category.trim()) errors.category = 'Category is required';

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      showToast('Please correct validation errors.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      setValidationErrors({});

      await noteService.updateNote(id, {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        priority,
        color: selectedColor,
        pinned,
      });

      showToast('Note updated successfully!', 'success');
      navigate('/');
    } catch (error) {
      console.error(error);
      const serverErrors = error.response?.data?.errors;
      if (serverErrors) {
        setValidationErrors(serverErrors);
      }
      showToast(error.response?.data?.message || 'Failed to update note.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container form-page-container">
        <div className="glass loading-card">
          <div className="spinner"></div>
          <p>Loading note details...</p>
        </div>
        <style>{`
          .loading-card {
            border-radius: 20px;
            padding: 4rem;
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

  return (
    <div className="container form-page-container">
      <div className="form-header">
        <Link to="/" className="btn-back">
          <IoArrowBackOutline size={20} />
          <span>Back to Dashboard</span>
        </Link>
        <h1>Edit Note</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass form-card"
        style={{ borderTop: `6px solid ${selectedColor}` }}
      >
        <div className="form-group">
          <label className="form-label" htmlFor="title">Title *</label>
          <input
            type="text"
            id="title"
            placeholder="Give your note a title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`form-control ${validationErrors.title ? 'is-invalid' : ''}`}
            disabled={submitting}
          />
          {validationErrors.title && <span className="error-text">{validationErrors.title}</span>}
        </div>

        <div className="row-fields">
          <div className="form-group flex-1">
            <label className="form-label" htmlFor="category">Category *</label>
            <input
              type="text"
              id="category"
              placeholder="e.g. Work, Study, Personal"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`form-control ${validationErrors.category ? 'is-invalid' : ''}`}
              disabled={submitting}
              list="categories-datalist"
            />
            <datalist id="categories-datalist">
              <option value="Work" />
              <option value="Personal" />
              <option value="Study" />
              <option value="Finance" />
              <option value="Ideas" />
            </datalist>
            {validationErrors.category && <span className="error-text">{validationErrors.category}</span>}
          </div>

          <div className="form-group flex-1">
            <label className="form-label">Priority</label>
            <div className="priority-options">
              {['Low', 'Medium', 'High'].map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`priority-selector-btn priority-btn-${p.toLowerCase()} ${priority === p ? 'active' : ''}`}
                  disabled={submitting}
                >
                  <span className={`dot dot-${p.toLowerCase()}`}></span>
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Note Color Customizer */}
        <div className="form-group">
          <label className="form-label">Note Color Accent</label>
          <div className="color-palette-container">
            {COLOR_PALETTE.map((color) => (
              <button
                type="button"
                key={color.hex}
                onClick={() => setSelectedColor(color.hex)}
                className={`color-bubble ${selectedColor === color.hex ? 'active' : ''}`}
                style={{ backgroundColor: color.hex }}
                title={color.name}
                disabled={submitting}
              />
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="description">Note Content *</label>
          <textarea
            id="description"
            placeholder="Type your note description here..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`form-control ${validationErrors.description ? 'is-invalid' : ''}`}
            disabled={submitting}
          />
          {validationErrors.description && <span className="error-text">{validationErrors.description}</span>}
        </div>

        {/* Pin status checkbox */}
        <div className="form-group pin-checkbox-container">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              disabled={submitting}
              className="checkbox-input"
            />
            Keep this note pinned to the top of my dashboard
          </label>
        </div>

        <div className="form-actions">
          <Link to="/" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <IoSaveOutline size={18} />
            <span>{submitting ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>

      <style>{`
        .form-page-container {
          padding-top: 2rem;
          padding-bottom: 4rem;
          max-width: 760px;
        }

        .form-header {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          margin-bottom: 2rem;
        }

        .btn-back {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
          font-weight: 500;
          font-size: 0.9rem;
          align-self: flex-start;
          transition: transform 0.2s, color 0.2s;
        }

        .btn-back:hover {
          color: var(--text-primary);
          transform: translateX(-4px);
        }

        .form-header h1 {
          font-size: 2rem;
        }

        .form-card {
          border-radius: 20px;
          padding: 2.25rem;
          box-shadow: var(--shadow-lg);
          transition: border-color 0.4s ease;
        }

        .row-fields {
          display: flex;
          gap: 1.5rem;
        }

        .flex-1 {
          flex: 1;
        }

        .priority-options {
          display: flex;
          background: var(--bg-input);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          overflow: hidden;
          padding: 3px;
        }

        .priority-selector-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          padding: 0.55rem;
          border-radius: 9px;
          background: none;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          color: var(--text-secondary);
          transition: all 0.2s;
        }

        .priority-selector-btn:hover {
          color: var(--text-primary);
        }

        .priority-selector-btn.active {
          color: #1e1e2e;
        }

        .priority-btn-low.active { background-color: var(--priority-low); }
        .priority-btn-medium.active { background-color: var(--priority-medium); }
        .priority-btn-high.active { background-color: var(--priority-high); }

        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          display: inline-block;
        }
        
        .dot-low { background-color: var(--priority-low); }
        .dot-medium { background-color: var(--priority-medium); }
        .dot-high { background-color: var(--priority-high); }
        .priority-selector-btn.active .dot { background-color: #1e1e2e; }

        /* Color Customizer */
        .color-palette-container {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
          padding: 0.25rem 0;
        }

        .color-bubble {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          cursor: pointer;
          border: 2px solid transparent;
          transition: transform 0.2s, border-color 0.2s;
          box-shadow: var(--shadow-sm);
        }

        .color-bubble:hover {
          transform: scale(1.15);
        }

        .color-bubble.active {
          border-color: var(--text-primary);
          transform: scale(1.1);
        }

        .pin-checkbox-container {
          display: flex;
          align-items: center;
          margin-top: 1rem;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--text-secondary);
          cursor: pointer;
        }

        .checkbox-input {
          width: 18px;
          height: 18px;
          border-radius: 4px;
          border: 1px solid var(--border-color);
          cursor: pointer;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          margin-top: 2rem;
          border-top: 1px solid var(--border-color);
          padding-top: 1.5rem;
        }

        .is-invalid {
          border-color: var(--color-rose);
        }

        .error-text {
          color: var(--color-rose);
          font-size: 0.8rem;
          margin-top: 0.35rem;
          display: block;
          font-weight: 500;
        }

        @media (max-width: 600px) {
          .row-fields {
            flex-direction: column;
            gap: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default EditNote;
