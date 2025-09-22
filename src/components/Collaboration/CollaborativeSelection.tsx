/**
 * Collaborative Selection Overlay - Shows elements selected by other users
 */

import React from 'react';
import { UserPresence } from '../../types/collaboration';
import { CanvasElement } from '../../types/canvas';

interface CollaborativeSelectionProps {
  elements: CanvasElement[];
  userPresences: UserPresence[];
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
  currentUserId: string;
}

interface SelectionOverlayProps {
  element: CanvasElement;
  userColor: string;
  userName: string;
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
}

const SelectionOverlay: React.FC<SelectionOverlayProps> = ({
  element,
  userColor,
  userName,
  viewport
}) => {
  // Transform element position based on viewport
  const screenPosition = {
    x: (element.position.x - viewport.x) * viewport.zoom,
    y: (element.position.y - viewport.y) * viewport.zoom
  };

  // Get element dimensions
  const getElementDimensions = () => {
    if ('data' in element && typeof element.data === 'object' && element.data) {
      if ('width' in element.data && 'height' in element.data) {
        return {
          width: (element.data.width as number) * viewport.zoom,
          height: (element.data.height as number) * viewport.zoom
        };
      }
    }
    
    // Default dimensions for elements without explicit size
    return {
      width: 100 * viewport.zoom,
      height: 50 * viewport.zoom
    };
  };

  const { width, height } = getElementDimensions();

  // Don't render if element is outside visible area
  if (
    screenPosition.x + width < 0 || 
    screenPosition.x > window.innerWidth ||
    screenPosition.y + height < 0 || 
    screenPosition.y > window.innerHeight
  ) {
    return null;
  }

  return (
    <div
      className="fixed pointer-events-none z-30"
      style={{
        left: screenPosition.x - 2,
        top: screenPosition.y - 2,
        width: width + 4,
        height: height + 4
      }}
    >
      {/* Selection border */}
      <div
        className="absolute inset-0 border-2 rounded animate-pulse"
        style={{
          borderColor: userColor,
          boxShadow: `0 0 8px ${userColor}40`
        }}
      />
      
      {/* User name label */}
      <div
        className="absolute -top-6 left-0 px-2 py-1 text-xs font-medium text-white rounded shadow-lg whitespace-nowrap"
        style={{ backgroundColor: userColor }}
      >
        {userName}
      </div>
      
      {/* Corner indicators */}
      <div
        className="absolute -top-1 -left-1 w-2 h-2 rounded-full"
        style={{ backgroundColor: userColor }}
      />
      <div
        className="absolute -top-1 -right-1 w-2 h-2 rounded-full"
        style={{ backgroundColor: userColor }}
      />
      <div
        className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full"
        style={{ backgroundColor: userColor }}
      />
      <div
        className="absolute -bottom-1 -right-1 w-2 h-2 rounded-full"
        style={{ backgroundColor: userColor }}
      />
    </div>
  );
};

export const CollaborativeSelection: React.FC<CollaborativeSelectionProps> = ({
  elements,
  userPresences,
  viewport,
  currentUserId
}) => {
  // Mock user data for demo
  const getUserById = (userId: string) => {
    const demoUsers: { [key: string]: { name: string; color: string } } = {
      'user-1': { name: 'You', color: '#6366f1' },
      'user-2': { name: 'Alice Johnson', color: '#ff6b6b' },
      'user-3': { name: 'Bob Smith', color: '#4ecdc4' }
    };
    
    return demoUsers[userId] || { name: 'Unknown User', color: '#999' };
  };

  return (
    <>
      {userPresences
        .filter(presence => presence.userId !== currentUserId)
        .map(presence => 
          presence.selectedElementIds.map(elementId => {
            const element = elements.find(el => el.id === elementId);
            if (!element) return null;

            const user = getUserById(presence.userId);
            
            return (
              <SelectionOverlay
                key={`${presence.userId}-${elementId}`}
                element={element}
                userColor={user.color}
                userName={user.name}
                viewport={viewport}
              />
            );
          })
        )}
    </>
  );
};

export default CollaborativeSelection;