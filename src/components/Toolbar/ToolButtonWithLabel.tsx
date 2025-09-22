import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface ToolButtonWithLabelProps {
  icon: LucideIcon;
  label: string;
  isActive?: boolean;
  onClick: () => void;
  shortcut?: string;
  disabled?: boolean;
  showLabel?: boolean;
}

export const ToolButtonWithLabel: React.FC<ToolButtonWithLabelProps> = ({
  icon: Icon,
  label,
  isActive = false,
  onClick,
  shortcut,
  disabled = false,
  showLabel = false,
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={`${label}${shortcut ? ` (${shortcut})` : ''}`}
      className={`
        relative group flex items-center gap-2 px-3 py-3 rounded-xl transition-all duration-200 
        ${disabled 
          ? 'bg-gray-800/50 text-gray-500 cursor-not-allowed' 
          : isActive 
            ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/25 ring-2 ring-blue-400/30' 
            : 'bg-white/10 hover:bg-white/20 text-white/90 hover:text-white'
        }
        backdrop-blur-sm border border-white/20 hover:border-white/30
        ${!disabled && 'hover:scale-105 active:scale-95'}
        ${showLabel ? 'min-w-fit' : 'min-w-[48px]'} min-h-[48px]
      `}
    >
      <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
      
      {/* Label next to icon */}
      {showLabel && (
        <span className="text-sm font-medium whitespace-nowrap">
          {label}
          {shortcut && <span className="ml-1 text-xs opacity-75">({shortcut})</span>}
        </span>
      )}
      
      {/* Tooltip - only show if label is not visible */}
      {!showLabel && (
        <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 
                        bg-gray-900 text-white text-xs py-2 px-3 rounded-lg
                        opacity-0 group-hover:opacity-100 transition-all duration-150
                        pointer-events-none whitespace-nowrap z-[9999] border border-white/20
                        shadow-xl shadow-black/50">
          {label}
          {shortcut && <span className="ml-2 text-blue-300 font-medium">({shortcut})</span>}
          {/* Tooltip Arrow pointing up */}
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 
                          border-4 border-transparent border-b-gray-900"></div>
        </div>
      )}
    </button>
  );
};