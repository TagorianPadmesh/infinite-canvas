/**
 * Custom hook for managing collaboration state and real-time features
 */

import { useState, useEffect, useCallback } from 'react';
import { CanvasElement, Point } from '../types/canvas';
import { User, UserPresence, CursorInfo } from '../types/collaboration';
import CollaborationService from '../services/collaborationService';

interface UseCollaborationOptions {
  canvasId: string;
  currentUser: User;
  onElementAdded?: (element: CanvasElement) => void;
  onElementUpdated?: (elementId: string, changes: Partial<CanvasElement>) => void;
  onElementDeleted?: (elementId: string) => void;
}

export const useCollaboration = ({
  canvasId,
  currentUser,
  onElementAdded,
  onElementUpdated,
  onElementDeleted
}: UseCollaborationOptions) => {
  const [isConnected, setIsConnected] = useState(false);
  const [connectedUsers, setConnectedUsers] = useState<UserPresence[]>([]);
  const [cursors, setCursors] = useState<CursorInfo[]>([]);
  const [collaborationService] = useState(() => CollaborationService.getInstance());

  // Helper function to get user info
  const getUser = useCallback((userId: string): User | undefined => {
    const demoUsers: { [key: string]: User } = {
      'user-1': { id: 'user-1', name: 'You', email: 'you@example.com', color: '#6366f1', isActive: true, lastSeen: new Date() },
      'user-2': { id: 'user-2', name: 'Alice Johnson', email: 'alice@example.com', color: '#ff6b6b', isActive: true, lastSeen: new Date() },
      'user-3': { id: 'user-3', name: 'Bob Smith', email: 'bob@example.com', color: '#4ecdc4', isActive: true, lastSeen: new Date() }
    };
    
    return demoUsers[userId];
  }, []);

  // Initialize collaboration when component mounts
  useEffect(() => {
    const initializeCollaboration = async () => {
      try {
        await collaborationService.initializeSession(canvasId, currentUser);
        setIsConnected(true);
      } catch (error) {
        console.error('Failed to initialize collaboration:', error);
        setIsConnected(false);
      }
    };

    initializeCollaboration();

    // Set up event listeners
    const handleConnected = () => {
      setIsConnected(true);
    };

    const handleDisconnected = () => {
      setIsConnected(false);
      setConnectedUsers([]);
      setCursors([]);
    };

    const handleUserJoined = (data: unknown) => {
      const eventData = data as { user: User; presence: UserPresence };
      console.log('User joined:', eventData.user.name);
      setConnectedUsers(prev => {
        const existing = prev.find(p => p.userId === eventData.user.id);
        if (existing) {
          return prev.map(p => p.userId === eventData.user.id ? eventData.presence : p);
        }
        return [...prev, eventData.presence];
      });
    };

    const handleUserLeft = (data: unknown) => {
      const eventData = data as { userId: string };
      console.log('User left:', eventData.userId);
      setConnectedUsers(prev => prev.filter(p => p.userId !== eventData.userId));
      setCursors(prev => prev.filter(c => c.userId !== eventData.userId));
    };

    const handleCursorMoved = (data: unknown) => {
      const eventData = data as { userId: string; cursor: Point };
      const user = getUser(eventData.userId);
      if (user) {
        setCursors(prev => {
          const existing = prev.find(c => c.userId === eventData.userId);
          const newCursor: CursorInfo = {
            userId: eventData.userId,
            position: eventData.cursor,
            color: user.color,
            userName: user.name,
            isVisible: true
          };

          if (existing) {
            return prev.map(c => c.userId === eventData.userId ? newCursor : c);
          }
          return [...prev, newCursor];
        });
      }
    };

    const handleElementAdded = (data: unknown) => {
      const eventData = data as { element: CanvasElement };
      console.log('Remote element added:', eventData.element.id);
      onElementAdded?.(eventData.element);
    };

    const handleElementUpdated = (data: unknown) => {
      const eventData = data as { elementId: string; changes: Partial<CanvasElement> };
      console.log('Remote element updated:', eventData.elementId);
      onElementUpdated?.(eventData.elementId, eventData.changes);
    };

    const handleElementDeleted = (data: unknown) => {
      const eventData = data as { elementId: string };
      console.log('Remote element deleted:', eventData.elementId);
      onElementDeleted?.(eventData.elementId);
    };

    const handleSelectionChanged = (data: unknown) => {
      const eventData = data as { userId: string; selectedElementIds: string[] };
      setConnectedUsers(prev => 
        prev.map(presence => 
          presence.userId === eventData.userId 
            ? { ...presence, selectedElementIds: eventData.selectedElementIds, lastActivity: new Date() }
            : presence
        )
      );
    };

    // Register event listeners
    collaborationService.on('connected', handleConnected);
    collaborationService.on('disconnected', handleDisconnected);
    collaborationService.on('user_joined', handleUserJoined);
    collaborationService.on('user_left', handleUserLeft);
    collaborationService.on('cursor_moved', handleCursorMoved);
    collaborationService.on('element_added', handleElementAdded);
    collaborationService.on('element_updated', handleElementUpdated);
    collaborationService.on('element_deleted', handleElementDeleted);
    collaborationService.on('selection_changed', handleSelectionChanged);

    // Cleanup on unmount
    return () => {
      collaborationService.off('connected', handleConnected);
      collaborationService.off('disconnected', handleDisconnected);
      collaborationService.off('user_joined', handleUserJoined);
      collaborationService.off('user_left', handleUserLeft);
      collaborationService.off('cursor_moved', handleCursorMoved);
      collaborationService.off('element_added', handleElementAdded);
      collaborationService.off('element_updated', handleElementUpdated);
      collaborationService.off('element_deleted', handleElementDeleted);
      collaborationService.off('selection_changed', handleSelectionChanged);
      
      collaborationService.disconnect();
    };
  }, [canvasId, currentUser, onElementAdded, onElementUpdated, onElementDeleted, collaborationService, getUser]);

  // Collaboration actions
  const updateCursor = useCallback((position: Point) => {
    if (isConnected) {
      collaborationService.updateCursor(position);
    }
  }, [isConnected, collaborationService]);

  const broadcastElementAdded = useCallback((element: CanvasElement) => {
    if (isConnected) {
      collaborationService.addElement(element);
    }
  }, [isConnected, collaborationService]);

  const broadcastElementUpdated = useCallback((elementId: string, changes: Partial<CanvasElement>) => {
    if (isConnected) {
      collaborationService.updateElement(elementId, changes);
    }
  }, [isConnected, collaborationService]);

  const broadcastElementDeleted = useCallback((elementId: string) => {
    if (isConnected) {
      collaborationService.deleteElement(elementId);
    }
  }, [isConnected, collaborationService]);

  const broadcastSelectionChanged = useCallback((selectedElementIds: string[]) => {
    if (isConnected) {
      collaborationService.updateSelection(selectedElementIds);
    }
  }, [isConnected, collaborationService]);

  return {
    // State
    isConnected,
    connectedUsers,
    cursors,
    
    // Actions
    updateCursor,
    broadcastElementAdded,
    broadcastElementUpdated,
    broadcastElementDeleted,
    broadcastSelectionChanged,
    
    // Service instance for advanced usage
    collaborationService
  };
};

export default useCollaboration;