import React, { useState } from 'react';
import type { LucideIcon } from 'lucide-react';

interface ToolButtonProps {
  icon: LucideIcon;
  label: string;
  isActive?: boolean;
  onClick: () => void;
  shortcut?: string;
  disabled?: boolean;
}

export const ToolButton: React.FC<ToolButtonProps> = ({
  icon: Icon,
  label,
  isActive = false,
  onClick,
  shortcut,
  disabled = false,
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      className={`
        relative group p-3 rounded-xl transition-all duration-200 
        ${disabled 
          ? 'bg-gray-800/50 text-gray-500 cursor-not-allowed' 
          : isActive 
            ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25 ring-2 ring-blue-400/30' 
            : 'bg-white/10 hover:bg-white/20 text-white/90 hover:text-white'
        }
        backdrop-blur-sm border border-white/20 hover:border-white/30
        ${!disabled && 'hover:scale-105 active:scale-95'}
        min-w-[48px] min-h-[48px] flex items-center justify-center
      `}
    >
      <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
      
      {/* Tooltip with React state control */}
      {showTooltip && (
        <div 
          className="fixed pointer-events-none whitespace-nowrap"
          style={{
            left: '50%',
            top: '100%',
            transform: 'translateX(-50%)',
            marginTop: '12px',
            backgroundColor: '#000000',
            color: '#ffffff',
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '500',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
            zIndex: 9999
          }}
        >
          {label}
          {shortcut && (
            <span style={{ marginLeft: '8px', color: '#fbbf24', fontWeight: 'bold' }}>
              ({shortcut})
            </span>
          )}
          {/* Tooltip Arrow pointing up */}
          <div 
            style={{
              position: 'absolute',
              bottom: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              borderLeft: '6px solid transparent',
              borderRight: '6px solid transparent', 
              borderBottom: '6px solid #000000'
            }}
          ></div>
        </div>
      )}
    </button>
  );
};