import React, { createContext, useContext, useState, useCallback } from 'react';
import { IoCheckmarkCircle, IoAlertCircle, IoInformationCircle, IoClose } from 'react-icons/io5';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <NotificationContext.Provider value={{ showToast }}>
      {children}
      
      {/* Toast Portal Container */}
      <div className="toast-container">
        {toasts.map((toast) => {
          let Icon = IoInformationCircle;
          let toastClass = 'toast-info';

          if (toast.type === 'success') {
            Icon = IoCheckmarkCircle;
            toastClass = 'toast-success';
          } else if (toast.type === 'error') {
            Icon = IoAlertCircle;
            toastClass = 'toast-error';
          } else if (toast.type === 'warning') {
            Icon = IoAlertCircle;
            toastClass = 'toast-warning';
          }

          return (
            <div key={toast.id} className={`toast-card glass ${toastClass}`}>
              <span className="toast-icon">
                <Icon size={20} />
              </span>
              <p className="toast-message">{toast.message}</p>
              <button className="toast-close" onClick={() => removeToast(toast.id)}>
                <IoClose size={16} />
              </button>
            </div>
          );
        })}
      </div>

      <style>{`
        .toast-container {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          z-index: 1000;
          max-width: 380px;
          width: calc(100vw - 4rem);
        }

        .toast-card {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem;
          border-radius: 14px;
          box-shadow: var(--shadow-lg);
          animation: slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          position: relative;
          overflow: hidden;
        }

        .toast-card::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
        }

        .toast-success::before { background-color: var(--color-green); }
        .toast-error::before { background-color: var(--color-rose); }
        .toast-warning::before { background-color: var(--color-peach); }
        .toast-info::before { background-color: var(--color-blue); }

        .toast-icon {
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .toast-success .toast-icon { color: var(--color-green); }
        .toast-error .toast-icon { color: var(--color-rose); }
        .toast-warning .toast-icon { color: var(--color-peach); }
        .toast-info .toast-icon { color: var(--color-blue); }

        .toast-message {
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--text-primary);
          flex: 1;
          line-height: 1.4;
        }

        .toast-close {
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2px;
          border-radius: 50%;
          transition: background-color 0.2s;
        }

        .toast-close:hover {
          background-color: var(--border-color);
          color: var(--text-primary);
        }

        @keyframes slideInRight {
          from {
            transform: translateX(120%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
