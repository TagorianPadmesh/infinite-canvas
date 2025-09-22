/**
 * Comment Indicator - Shows comment count on canvas elements
 */

import React from 'react';
import { MessageSquare } from 'lucide-react';

interface CommentIndicatorProps {
  commentCount: number;
  unresolvedCount: number;
  position: { x: number; y: number };
  viewport: { x: number; y: number; zoom: number };
  onClick: () => void;
}

export const CommentIndicator: React.FC<CommentIndicatorProps> = ({
  commentCount,
  unresolvedCount,
  position,
  viewport,
  onClick
}) => {
  if (commentCount === 0) return null;

  // Transform position based on viewport
  const screenPosition = {
    x: (position.x - viewport.x) * viewport.zoom,
    y: (position.y - viewport.y) * viewport.zoom
  };

  // Don't render if outside visible area
  if (
    screenPosition.x < -50 || 
    screenPosition.x > window.innerWidth + 50 ||
    screenPosition.y < -50 || 
    screenPosition.y > window.innerHeight + 50
  ) {
    return null;
  }

  return (
    <button
      onClick={onClick}
      className="fixed z-30 transform -translate-x-1/2 -translate-y-1/2"
      style={{
        left: screenPosition.x + 20,
        top: screenPosition.y - 10
      }}
    >
      <div className={`relative flex items-center justify-center w-6 h-6 rounded-full shadow-lg transition-all duration-200 hover:scale-110 ${
        unresolvedCount > 0 
          ? 'bg-red-500 text-white' 
          : 'bg-blue-500 text-white'
      }`}>
        <MessageSquare size={12} />
        
        {/* Comment count badge */}
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-gray-900 border border-gray-600 rounded-full flex items-center justify-center">
          <span className="text-xs font-medium text-white">
            {commentCount > 9 ? '9+' : commentCount}
          </span>
        </div>
      </div>
    </button>
  );
};

export default CommentIndicator;