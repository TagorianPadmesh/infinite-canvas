/**
 * Real-time collaboration service using WebSocket
 * Handles user presence, live cursors, and synchronized editing
 */

import { CanvasElement, Point } from '../types/canvas';
import { 
  User, 
  UserPresence, 
  CollaborationEvent, 
  ElementOperation, 
  CursorInfo
} from '../types/collaboration';
import { generateId } from '../utils/canvasUtils';

export class CollaborationService {
  private static instance: CollaborationService;
  private socket: WebSocket | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 1000;
  private currentUser: User | null = null;
  private sessionId: string | null = null;
  private canvasId: string | null = null;
  
  // Event listeners
  private eventListeners: { [key: string]: ((data?: unknown) => void)[] } = {};
  
  // Collaboration state
  private connectedUsers = new Map<string, UserPresence>();
  private pendingOperations = new Map<string, ElementOperation>();
  private operationQueue: ElementOperation[] = [];

  static getInstance(): CollaborationService {
    if (!CollaborationService.instance) {
      CollaborationService.instance = new CollaborationService();
    }
    return CollaborationService.instance;
  }

  /**
   * Initialize collaboration session
   */
  async initializeSession(canvasId: string, user: User): Promise<void> {
    this.canvasId = canvasId;
    this.currentUser = user;
    this.sessionId = generateId();
    
    // For demo purposes, we'll simulate WebSocket connection
    // In production, this would connect to a real WebSocket server
    await this.connectWebSocket();
  }

  /**
   * Connect to WebSocket server
   */
  private async connectWebSocket(): Promise<void> {
    try {
      // Simulate WebSocket connection for demo
      // In production: new WebSocket('wss://your-collaboration-server.com')
      this.simulateWebSocketConnection();
      
      this.isConnected = true;
      this.reconnectAttempts = 0;
      
      // Join collaboration session
      this.sendEvent({
        type: 'user_joined',
        data: { user: this.currentUser || undefined }
      });
      
      this.emit('connected');
    } catch (error) {
      console.error('Failed to connect to collaboration server:', error);
      this.handleConnectionError();
    }
  }

  /**
   * Simulate WebSocket connection for demo purposes
   */
  private simulateWebSocketConnection(): void {
    // Create a mock WebSocket-like interface
    const mockSocket = {
      send: (data: string) => {
        // Simulate server processing
        setTimeout(() => {
          const event = JSON.parse(data);
          this.handleServerEvent(event);
        }, 50);
      },
      close: () => {
        this.isConnected = false;
      }
    };
    
    this.socket = mockSocket as WebSocket;
    
    // Simulate other users joining
    setTimeout(() => {
      this.simulateOtherUsers();
    }, 1000);
  }

  /**
   * Simulate other users for demo
   */
  private simulateOtherUsers(): void {
    const demoUsers = [
      {
        id: 'user-2',
        name: 'Alice Johnson',
        email: 'alice@example.com',
        color: '#ff6b6b',
        isActive: true,
        lastSeen: new Date()
      },
      {
        id: 'user-3',
        name: 'Bob Smith',
        email: 'bob@example.com',
        color: '#4ecdc4',
        isActive: true,
        lastSeen: new Date()
      }
    ];

    demoUsers.forEach((user, index) => {
      setTimeout(() => {
        this.handleUserJoined(user, {
          cursor: { x: 200 + index * 100, y: 200 + index * 50 },
          viewport: { x: 0, y: 0, zoom: 1 },
          selectedElementIds: [],
          lastActivity: new Date()
        });
      }, (index + 1) * 2000);
    });
  }

  /**
   * Send collaboration event
   */
  private sendEvent(event: Partial<CollaborationEvent>): void {
    if (!this.isConnected || !this.socket || !this.currentUser) return;

    const fullEvent: CollaborationEvent = {
      id: generateId(),
      userId: this.currentUser.id,
      timestamp: new Date(),
      ...event
    } as CollaborationEvent;

    try {
      this.socket.send(JSON.stringify(fullEvent));
    } catch (error) {
      console.error('Failed to send collaboration event:', error);
      this.queueOperation(fullEvent);
    }
  }

  /**
   * Handle server events
   */
  private handleServerEvent(event: CollaborationEvent): void {
    switch (event.type) {
      case 'user_joined':
        if (event.data.user && event.userId !== this.currentUser?.id) {
          this.handleUserJoined(event.data.user, {
            userId: event.userId,
            selectedElementIds: [],
            lastActivity: event.timestamp
          });
        }
        break;
        
      case 'user_left':
        this.handleUserLeft(event.userId);
        break;
        
      case 'cursor_moved':
        if (event.data.cursor) {
          this.handleCursorMoved(event.userId, event.data.cursor);
        }
        break;
        
      case 'element_added':
        if (event.data.element) {
          this.handleElementAdded(event.data.element, event.userId);
        }
        break;
        
      case 'element_updated':
        if (event.data.elementId && event.data.changes) {
          this.handleElementUpdated(event.data.elementId, event.data.changes, event.userId);
        }
        break;
        
      case 'element_deleted':
        if (event.data.elementId) {
          this.handleElementDeleted(event.data.elementId, event.userId);
        }
        break;
        
      case 'selection_changed':
        if (event.data.selectedElementIds) {
          this.handleSelectionChanged(event.userId, event.data.selectedElementIds);
        }
        break;
    }
  }

  /**
   * Update user cursor position
   */
  updateCursor(position: Point): void {
    if (!this.currentUser) return;
    
    this.sendEvent({
      type: 'cursor_moved',
      data: { cursor: position }
    });
  }

  /**
   * Broadcast element addition
   */
  addElement(element: CanvasElement): void {
    this.sendEvent({
      type: 'element_added',
      data: { element }
    });
  }

  /**
   * Broadcast element update
   */
  updateElement(elementId: string, changes: Partial<CanvasElement>): void {
    this.sendEvent({
      type: 'element_updated',
      data: { elementId, changes }
    });
  }

  /**
   * Broadcast element deletion
   */
  deleteElement(elementId: string): void {
    this.sendEvent({
      type: 'element_deleted',
      data: { elementId }
    });
  }

  /**
   * Broadcast selection change
   */
  updateSelection(selectedElementIds: string[]): void {
    this.sendEvent({
      type: 'selection_changed',
      data: { selectedElementIds }
    });
  }

  /**
   * Get connected users
   */
  getConnectedUsers(): UserPresence[] {
    return Array.from(this.connectedUsers.values());
  }

  /**
   * Get user cursors
   */
  getUserCursors(): CursorInfo[] {
    return Array.from(this.connectedUsers.entries())
      .filter(([userId, presence]) => 
        userId !== this.currentUser?.id && presence.cursor
      )
      .map(([userId, presence]) => {
        const user = this.findUserById(userId);
        return {
          userId,
          position: presence.cursor!,
          color: user?.color || '#999',
          userName: user?.name || 'Unknown',
          isVisible: true
        };
      });
  }

  /**
   * Event handlers
   */
  private handleUserJoined(user: User, presence: Partial<UserPresence>): void {
    const userPresence: UserPresence = {
      userId: user.id,
      selectedElementIds: [],
      lastActivity: new Date(),
      ...presence
    };
    
    this.connectedUsers.set(user.id, userPresence);
    this.emit('user_joined', { user, presence: userPresence });
  }

  private handleUserLeft(userId: string): void {
    this.connectedUsers.delete(userId);
    this.emit('user_left', { userId });
  }

  private handleCursorMoved(userId: string, cursor: Point): void {
    const presence = this.connectedUsers.get(userId);
    if (presence) {
      presence.cursor = cursor;
      presence.lastActivity = new Date();
      this.emit('cursor_moved', { userId, cursor });
    }
  }

  private handleElementAdded(element: CanvasElement, userId: string): void {
    if (userId !== this.currentUser?.id) {
      this.emit('element_added', { element, userId });
    }
  }

  private handleElementUpdated(elementId: string, changes: Partial<CanvasElement>, userId: string): void {
    if (userId !== this.currentUser?.id) {
      this.emit('element_updated', { elementId, changes, userId });
    }
  }

  private handleElementDeleted(elementId: string, userId: string): void {
    if (userId !== this.currentUser?.id) {
      this.emit('element_deleted', { elementId, userId });
    }
  }

  private handleSelectionChanged(userId: string, selectedElementIds: string[]): void {
    const presence = this.connectedUsers.get(userId);
    if (presence) {
      presence.selectedElementIds = selectedElementIds;
      presence.lastActivity = new Date();
      this.emit('selection_changed', { userId, selectedElementIds });
    }
  }

  /**
   * Event system
   */
  on(event: string, callback: (data?: unknown) => void): void {
    if (!this.eventListeners[event]) {
      this.eventListeners[event] = [];
    }
    this.eventListeners[event].push(callback);
  }

  off(event: string, callback: (data?: unknown) => void): void {
    if (this.eventListeners[event]) {
      this.eventListeners[event] = this.eventListeners[event].filter(cb => cb !== callback);
    }
  }

  private emit(event: string, data?: unknown): void {
    if (this.eventListeners[event]) {
      this.eventListeners[event].forEach(callback => callback(data));
    }
  }

  /**
   * Utility methods
   */
  private findUserById(userId: string): User | undefined {
    // In a real app, this would query the user database
    const demoUsers = [
      { id: 'user-1', name: 'You', email: 'you@example.com', color: '#6366f1', isActive: true, lastSeen: new Date() },
      { id: 'user-2', name: 'Alice Johnson', email: 'alice@example.com', color: '#ff6b6b', isActive: true, lastSeen: new Date() },
      { id: 'user-3', name: 'Bob Smith', email: 'bob@example.com', color: '#4ecdc4', isActive: true, lastSeen: new Date() }
    ];
    
    return demoUsers.find(user => user.id === userId);
  }

  private queueOperation(event: CollaborationEvent): void {
    // Queue operations for retry when connection is restored
    console.log('Queuing operation for retry:', event);
  }

  private handleConnectionError(): void {
    this.isConnected = false;
    
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        this.connectWebSocket();
      }, this.reconnectInterval * this.reconnectAttempts);
    } else {
      this.emit('connection_failed');
    }
  }

  /**
   * Disconnect from collaboration session
   */
  disconnect(): void {
    if (this.socket) {
      this.sendEvent({
        type: 'user_left',
        data: {}
      });
      
      this.socket.close();
      this.socket = null;
    }
    
    this.isConnected = false;
    this.connectedUsers.clear();
    this.emit('disconnected');
  }
}

export default CollaborationService;