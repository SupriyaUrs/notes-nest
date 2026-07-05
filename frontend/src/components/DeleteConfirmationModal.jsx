import React, { useEffect } from 'react';
import { IoWarningOutline, IoClose } from 'react-icons/io5';

const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, noteTitle }) => {
  // Listen for Esc key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass modal-content animate-scale-up" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose}>
          <IoClose size={20} />
        </button>

        <div className="modal-body">
          <div className="warning-icon-container">
            <IoWarningOutline size={36} className="warning-icon" />
          </div>
          <h2>Delete Note?</h2>
          <p>
            Are you sure you want to delete <strong>"{noteTitle}"</strong>? This action cannot be undone.
          </p>
        </div>

        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm}>
            Delete Note
          </button>
        </div>
      </div>

      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(13, 13, 18, 0.6);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1.5rem;
        }

        .modal-content {
          max-width: 440px;
          width: 100%;
          border-radius: 20px;
          padding: 2rem;
          position: relative;
          text-align: center;
          box-shadow: var(--shadow-lg);
          background: var(--bg-modal);
        }

        .modal-close-btn {
          position: absolute;
          top: 1.25rem;
          right: 1.25rem;
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 4px;
          border-radius: 50%;
          display: flex;
          transition: background-color 0.2s;
        }

        .modal-close-btn:hover {
          background-color: var(--border-color);
          color: var(--text-primary);
        }

        .modal-body {
          margin-bottom: 1.75rem;
        }

        .warning-icon-container {
          width: 64px;
          height: 64px;
          background: rgba(243, 139, 168, 0.12);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.25rem;
        }

        .warning-icon {
          color: var(--color-rose);
        }

        .modal-body h2 {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .modal-body p {
          color: var(--text-secondary);
          font-size: 0.95rem;
          line-height: 1.5;
        }

        .modal-actions {
          display: flex;
          justify-content: center;
          gap: 1rem;
        }

        .modal-actions button {
          flex: 1;
        }

        .animate-scale-up {
          animation: scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @keyframes scaleUp {
          from {
            transform: scale(0.92);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

export default DeleteConfirmationModal;
