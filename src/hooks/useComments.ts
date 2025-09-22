/**
 * Custom hook for managing comments state and functionality
 */

import { useState, useCallback } from 'react';
import { Comment, User, Notification } from '../types/collaboration';
import { generateId } from '../utils/canvasUtils';

interface UseCommentsOptions {
  currentUser: User;
  onNotification?: (notification: Notification) => void;
}

export const useComments = ({ currentUser, onNotification }: UseCommentsOptions) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Create initial demo comments
  const initializeDemoComments = useCallback(() => {
    const demoComments: Comment[] = [
      {
        id: 'comment-1',
        elementId: undefined, // General comment
        position: { x: 200, y: 150 },
        content: 'This canvas looks great! I love the clean design and the intuitive interface.',
        author: {
          id: 'user-2',
          name: 'Alice Johnson',
          email: 'alice@example.com',
          color: '#ff6b6b',
          isActive: true,
          lastSeen: new Date()
        },
        createdAt: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
        isResolved: false,
        replies: [],
        mentions: [],
        reactions: [
          { emoji: '👍', users: ['user-1', 'user-3'] },
          { emoji: '❤️', users: ['user-1'] }
        ]
      },
      {
        id: 'comment-2',
        position: { x: 400, y: 300 },
        content: 'Should we add more visual hierarchy here? Maybe increase the font size for headers?',
        author: {
          id: 'user-3',
          name: 'Bob Smith',
          email: 'bob@example.com',
          color: '#4ecdc4',
          isActive: true,
          lastSeen: new Date()
        },
        createdAt: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
        isResolved: false,
        replies: [
          {
            id: 'reply-1',
            position: { x: 400, y: 300 },
            content: 'Good point! I think 18px would be better for the main headers.',
            author: currentUser,
            createdAt: new Date(Date.now() - 1000 * 60 * 10), // 10 minutes ago
            isResolved: false,
            replies: [],
            mentions: ['Bob Smith'],
            reactions: []
          }
        ],
        mentions: [],
        reactions: []
      }
    ];

    setComments(demoComments);
  }, [currentUser]);

  // Add a new comment
  const addComment = useCallback((
    elementId: string | undefined,
    content: string,
    position: { x: number; y: number }
  ) => {
    const newComment: Comment = {
      id: generateId(),
      elementId,
      position,
      content,
      author: currentUser,
      createdAt: new Date(),
      isResolved: false,
      replies: [],
      mentions: extractMentions(content),
      reactions: []
    };

    setComments(prev => [newComment, ...prev]);

    // Create notifications for mentions
    newComment.mentions.forEach(mention => {
      const notification: Notification = {
        id: generateId(),
        type: 'mention',
        title: 'You were mentioned',
        message: `${currentUser.name} mentioned you in a comment`,
        userId: mention, // In real app, this would be user ID
        canvasId: 'demo-canvas',
        isRead: false,
        createdAt: new Date(),
        actionUrl: `#comment-${newComment.id}`
      };

      onNotification?.(notification);
    });

    return newComment.id;
  }, [currentUser, onNotification]);

  // Reply to a comment
  const replyToComment = useCallback((commentId: string, content: string) => {
    const reply: Comment = {
      id: generateId(),
      position: { x: 0, y: 0 }, // Replies don't have independent positions
      content,
      author: currentUser,
      createdAt: new Date(),
      isResolved: false,
      replies: [],
      mentions: extractMentions(content),
      reactions: []
    };

    setComments(prev => prev.map(comment => {
      if (comment.id === commentId) {
        return {
          ...comment,
          replies: [...comment.replies, reply]
        };
      }
      // Check nested replies
      if (comment.replies.some(r => r.id === commentId)) {
        return {
          ...comment,
          replies: comment.replies.map(r => 
            r.id === commentId 
              ? { ...r, replies: [...r.replies, reply] }
              : r
          )
        };
      }
      return comment;
    }));

    // Notify mentioned users
    reply.mentions.forEach(mention => {
      const notification: Notification = {
        id: generateId(),
        type: 'mention',
        title: 'You were mentioned',
        message: `${currentUser.name} mentioned you in a reply`,
        userId: mention,
        canvasId: 'demo-canvas',
        isRead: false,
        createdAt: new Date(),
        actionUrl: `#comment-${commentId}`
      };

      onNotification?.(notification);
    });
  }, [currentUser, onNotification]);

  // Resolve a comment
  const resolveComment = useCallback((commentId: string) => {
    setComments(prev => prev.map(comment => {
      if (comment.id === commentId) {
        return { ...comment, isResolved: true };
      }
      // Check nested replies
      if (comment.replies.some(r => r.id === commentId)) {
        return {
          ...comment,
          replies: comment.replies.map(r => 
            r.id === commentId 
              ? { ...r, isResolved: true }
              : r
          )
        };
      }
      return comment;
    }));
  }, []);

  // Delete a comment
  const deleteComment = useCallback((commentId: string) => {
    setComments(prev => {
      // Remove top-level comment
      const filtered = prev.filter(comment => comment.id !== commentId);
      
      // Remove nested replies
      return filtered.map(comment => ({
        ...comment,
        replies: comment.replies.filter(reply => reply.id !== commentId)
      }));
    });
  }, []);

  // Add/remove reaction
  const toggleReaction = useCallback((commentId: string, emoji: string) => {
    setComments(prev => prev.map(comment => {
      if (comment.id === commentId) {
        return updateCommentReaction(comment, emoji, currentUser.id);
      }
      // Check nested replies
      if (comment.replies.some(r => r.id === commentId)) {
        return {
          ...comment,
          replies: comment.replies.map(r => 
            r.id === commentId 
              ? updateCommentReaction(r, emoji, currentUser.id)
              : r
          )
        };
      }
      return comment;
    }));
  }, [currentUser.id]);

  // Get comments for a specific element
  const getCommentsForElement = useCallback((elementId: string) => {
    return comments.filter(comment => comment.elementId === elementId);
  }, [comments]);

  // Get unresolved comments count
  const getUnresolvedCount = useCallback((elementId?: string) => {
    const relevantComments = elementId 
      ? comments.filter(c => c.elementId === elementId)
      : comments;
    
    return relevantComments.reduce((count, comment) => {
      let unresolvedCount = comment.isResolved ? 0 : 1;
      unresolvedCount += comment.replies.filter(reply => !reply.isResolved).length;
      return count + unresolvedCount;
    }, 0);
  }, [comments]);

  return {
    // State
    comments,
    notifications,
    
    // Actions
    addComment,
    replyToComment,
    resolveComment,
    deleteComment,
    toggleReaction,
    
    // Queries
    getCommentsForElement,
    getUnresolvedCount,
    
    // Demo initialization
    initializeDemoComments
  };
};

// Helper functions
function extractMentions(content: string): string[] {
  const mentionRegex = /@(\w+(?:\s+\w+)*)/g;
  const mentions: string[] = [];
  let match;
  
  while ((match = mentionRegex.exec(content)) !== null) {
    mentions.push(match[1]);
  }
  
  return mentions;
}

function updateCommentReaction(comment: Comment, emoji: string, userId: string): Comment {
  const existingReaction = comment.reactions.find(r => r.emoji === emoji);
  
  if (existingReaction) {
    const hasUserReacted = existingReaction.users.includes(userId);
    
    if (hasUserReacted) {
      // Remove user's reaction
      const updatedUsers = existingReaction.users.filter(id => id !== userId);
      
      if (updatedUsers.length === 0) {
        // Remove the reaction entirely if no users left
        return {
          ...comment,
          reactions: comment.reactions.filter(r => r.emoji !== emoji)
        };
      } else {
        // Update the reaction with remaining users
        return {
          ...comment,
          reactions: comment.reactions.map(r => 
            r.emoji === emoji 
              ? { ...r, users: updatedUsers }
              : r
          )
        };
      }
    } else {
      // Add user's reaction
      return {
        ...comment,
        reactions: comment.reactions.map(r => 
          r.emoji === emoji 
            ? { ...r, users: [...r.users, userId] }
            : r
        )
      };
    }
  } else {
    // Create new reaction
    return {
      ...comment,
      reactions: [
        ...comment.reactions,
        { emoji, users: [userId] }
      ]
    };
  }
}

export default useComments;