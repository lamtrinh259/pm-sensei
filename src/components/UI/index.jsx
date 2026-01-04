import React from 'react';

export const Button = ({ children, variant = 'primary', onClick, disabled, className = '' }) => (
   <button
      className={`btn btn-${variant} ${className}`}
      onClick={onClick}
      disabled={disabled}
      style={{ opacity: disabled ? 0.6 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
   >
      {children}
   </button>
);

export const Card = ({ children, className = '', onClick }) => (
   <div className={`card ${className}`} onClick={onClick}>
      {children}
   </div>
);

export const ProgressBar = ({ progress }) => (
   <div style={{ width: '100%', height: '8px', background: '#E0E0E0', borderRadius: '4px', overflow: 'hidden' }}>
      <div
         style={{
            width: `${progress}%`,
            height: '100%',
            background: 'var(--color-success)',
            transition: 'width 0.3s ease'
         }}
      />
   </div>
);

export const Badge = ({ children, color = 'var(--color-primary)' }) => (
   <span style={{
      display: 'inline-block',
      padding: '4px 8px',
      borderRadius: '12px',
      background: color,
      color: 'white',
      fontSize: '0.75rem',
      fontWeight: 'bold'
   }}>
      {children}
   </span>
);
