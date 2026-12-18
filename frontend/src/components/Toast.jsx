import React, { useEffect } from 'react';
import { CheckCircleIcon, CloseIcon } from './Icons';

const Toast = ({ message, onClose, duration = 3500 }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [message, onClose, duration]);

  if (!message) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className="toast">
        <CheckCircleIcon size={18} />
        <span className="toast-text">{message}</span>
        <button
          type="button"
          className="toast-close"
          aria-label="Dismiss notification"
          onClick={onClose}
        >
          <CloseIcon size={14} />
        </button>
      </div>
    </div>
  );
};

export default Toast;
