/**
 * Live Cursors Component - Shows real-time cursor positions of other users
 */

import React, { useEffect, useState } from 'react';
import { CursorInfo } from '../../types/collaboration';

interface LiveCursorsProps {
  cursors: CursorInfo[];
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
}

interface CursorProps {
  cursor: CursorInfo;
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
}

const Cursor: React.FC<CursorProps> = ({ cursor, viewport }) => {
  const [isVisible, setIsVisible] = useState(true);

  // Auto-hide cursor after inactivity
  useEffect(() => {
    setIsVisible(true);
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [cursor.position]);

  if (!cursor.isVisible || !isVisible) {
    return null;
  }

  // Transform cursor position based on viewport
  const screenPosition = {
    x: (cursor.position.x - viewport.x) * viewport.zoom,
    y: (cursor.position.y - viewport.y) * viewport.zoom
  };

  // Don't render if cursor is outside visible area
  if (
    screenPosition.x < -50 || 
    screenPosition.x > window.innerWidth + 50 ||
    screenPosition.y < -50 || 
    screenPosition.y > window.innerHeight + 50
  ) {
    return null;
  }

  return (
    <div
      className="fixed pointer-events-none z-50 transition-all duration-150 ease-out"
      style={{
        left: screenPosition.x,
        top: screenPosition.y,
        transform: 'translate(-2px, -2px)'
      }}
    >
      {/* Cursor pointer */}
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        className="drop-shadow-lg"
      >
        <path
          d="M5.65376 12.3673H5.46026L5.31717 12.4976L0.500002 16.8829L0.500002 1.19841L11.7841 12.3673H5.65376Z"
          fill={cursor.color}
          stroke="white"
          strokeWidth="1"
        />
      </svg>
      
      {/* User name label */}
      <div
        className="absolute top-6 left-2 px-2 py-1 text-xs font-medium text-white rounded shadow-lg whitespace-nowrap"
        style={{ backgroundColor: cursor.color }}
      >
        {cursor.userName}
      </div>
    </div>
  );
};

export const LiveCursors: React.FC<LiveCursorsProps> = ({ cursors, viewport }) => {
  return (
    <>
      {cursors.map((cursor) => (
        <Cursor
          key={cursor.userId}
          cursor={cursor}
          viewport={viewport}
        />
      ))}
    </>
  );
};

export default LiveCursors;