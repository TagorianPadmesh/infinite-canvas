/**
 * Collaboration types for real-time collaborative editing
 */

import { CanvasElement, Point } from './canvas';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  color: string;
  isActive: boolean;
  lastSeen: Date;
}

export interface UserPresence {
  userId: string;
  cursor?: Point;
  viewport?: {
    x: number;
    y: number;
    zoom: number;
  };
  selectedElementIds: string[];
  isTyping?: boolean;
  lastActivity: Date;
}

export interface CollaborationSession {
  id: string;
  canvasId: string;
  users: User[];
  createdAt: Date;
  isActive: boolean;
}

export interface CollaborationEvent {
  id: string;
  type: 'element_added' | 'element_updated' | 'element_deleted' | 'cursor_moved' | 'user_joined' | 'user_left' | 'selection_changed';
  userId: string;
  timestamp: Date;
  data: {
    element?: CanvasElement;
    elementId?: string;
    changes?: Partial<CanvasElement>;
    cursor?: Point;
    selectedElementIds?: string[];
    user?: User;
  };
}

export interface ElementOperation {
  type: 'add' | 'update' | 'delete';
  elementId: string;
  element?: CanvasElement;
  changes?: Partial<CanvasElement>;
  userId: string;
  timestamp: Date;
  operationId: string;
}

export interface ConflictResolution {
  operationId: string;
  conflictType: 'concurrent_edit' | 'delete_conflict' | 'version_mismatch';
  resolution: 'accept_local' | 'accept_remote' | 'merge' | 'manual';
  resolvedBy: string;
  timestamp: Date;
}

export interface CursorInfo {
  userId: string;
  position: Point;
  color: string;
  userName: string;
  isVisible: boolean;
}

export interface SharePermission {
  userId: string;
  level: 'view' | 'comment' | 'edit' | 'admin';
  grantedBy: string;
  grantedAt: Date;
}

export interface CanvasShare {
  id: string;
  canvasId: string;
  shareType: 'public' | 'private' | 'organization';
  permissions: SharePermission[];
  shareUrl?: string;
  expiresAt?: Date;
  createdBy: string;
  createdAt: Date;
}

export interface Comment {
  id: string;
  elementId?: string;
  position: Point;
  content: string;
  author: User;
  createdAt: Date;
  updatedAt?: Date;
  isResolved: boolean;
  replies: Comment[];
  mentions: string[];
  reactions: { emoji: string; users: string[] }[];
}

export interface Notification {
  id: string;
  type: 'comment' | 'mention' | 'share' | 'collaboration';
  title: string;
  message: string;
  userId: string;
  canvasId: string;
  isRead: boolean;
  createdAt: Date;
  actionUrl?: string;
}