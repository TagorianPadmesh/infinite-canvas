/**
 * Comments Panel - Sidebar panel for managing comments
 */

import React, { useState, useEffect } from 'react';
import { MessageSquare, Plus, X, Search } from 'lucide-react';
import { Comment, User } from '../../types/collaboration';
import { CanvasElement } from '../../types/canvas';
import CommentComponent from './CommentComponent';

interface CommentsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  comments: Comment[];
  elements: CanvasElement[];
  currentUser: User;
  onAddComment: (elementId: string | undefined, content: string, position: { x: number; y: number }) => void;
  onReplyToComment: (commentId: string, content: string) => void;
  onResolveComment: (commentId: string) => void;
  onDeleteComment: (commentId: string) => void;
  onReactionToComment: (commentId: string, emoji: string) => void;
  selectedElementId?: string;
}

type FilterType = 'all' | 'unresolved' | 'resolved' | 'mine';

export const CommentsPanel: React.FC<CommentsPanelProps> = ({
  isOpen,
  onClose,
  comments,
  elements,
  currentUser,
  onAddComment,
  onReplyToComment,
  onResolveComment,
  onDeleteComment,
  onReactionToComment,
  selectedElementId
}) => {
  const [newComment, setNewComment] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddingComment, setIsAddingComment] = useState(false);

  // Auto-focus new comment when element is selected
  useEffect(() => {
    if (selectedElementId) {
      setIsAddingComment(true);
    }
  }, [selectedElementId]);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      // Default position for general comments
      const position = { x: 100, y: 100 };
      onAddComment(selectedElementId, newComment, position);
      setNewComment('');
      setIsAddingComment(false);
    }
  };

  const getFilteredComments = () => {
    let filtered = comments;

    // Apply filter
    switch (filter) {
      case 'unresolved':
        filtered = filtered.filter(comment => !comment.isResolved);
        break;
      case 'resolved':
        filtered = filtered.filter(comment => comment.isResolved);
        break;
      case 'mine':
        filtered = filtered.filter(comment => comment.author.id === currentUser.id);
        break;
      default:
        break;
    }

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(comment =>
        comment.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comment.author.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort by creation date (newest first)
    return filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  };

  const getElementName = (elementId?: string) => {
    if (!elementId) return 'General';
    
    const element = elements.find(el => el.id === elementId);
    if (!element) return 'Unknown Element';
    
    if (element.type === 'text' && 'data' in element && typeof element.data === 'object' && element.data && 'content' in element.data) {
      const content = (element.data.content as string).substring(0, 30);
      return content + (content.length === 30 ? '...' : '');
    }
    
    return `${element.type} element`;
  };

  const unresolvedCount = comments.filter(c => !c.isResolved).length;
  const filteredComments = getFilteredComments();

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-gray-900 border-l border-gray-700 shadow-xl z-40 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <MessageSquare size={20} className="text-blue-400" />
            <h2 className="text-white font-medium">Comments</h2>
            {unresolvedCount > 0 && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                {unresolvedCount}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search comments..."
            className="w-full bg-gray-800 text-white pl-10 pr-4 py-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none text-sm"
          />
        </div>

        {/* Filters */}
        <div className="flex space-x-1">
          {([
            { key: 'all', label: 'All' },
            { key: 'unresolved', label: 'Open' },
            { key: 'resolved', label: 'Resolved' },
            { key: 'mine', label: 'Mine' }
          ] as const).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1 rounded text-xs transition-colors ${
                filter === key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Comments List */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Add Comment Button */}
        {!isAddingComment && (
          <button
            onClick={() => setIsAddingComment(true)}
            className="w-full mb-4 p-3 border-2 border-dashed border-gray-600 hover:border-blue-500 rounded-lg text-gray-400 hover:text-blue-400 transition-colors flex items-center justify-center space-x-2"
          >
            <Plus size={16} />
            <span>Add Comment</span>
          </button>
        )}

        {/* New Comment Form */}
        {isAddingComment && (
          <div className="mb-6 p-4 bg-gray-800 rounded-lg border border-gray-600">
            <div className="mb-3">
              <label className="block text-gray-300 text-sm font-medium mb-1">
                {selectedElementId ? `Comment on: ${getElementName(selectedElementId)}` : 'General Comment'}
              </label>
            </div>
            
            <form onSubmit={handleAddComment}>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="What would you like to discuss?"
                className="w-full bg-gray-700 text-white p-3 rounded border border-gray-600 focus:border-blue-500 focus:outline-none text-sm resize-none"
                rows={3}
                autoFocus
              />
              
              <div className="flex items-center space-x-2 mt-3">
                <button
                  type="submit"
                  disabled={!newComment.trim()}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-4 py-2 rounded text-sm transition-colors"
                >
                  Comment
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingComment(false);
                    setNewComment('');
                  }}
                  className="text-gray-400 hover:text-white text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Comments */}
        {filteredComments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare size={48} className="mx-auto mb-3 opacity-50" />
            <p className="text-lg mb-1">No comments yet</p>
            <p className="text-sm">
              {filter === 'all' 
                ? 'Start the conversation by adding a comment'
                : `No ${filter} comments found`}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredComments.map((comment) => (
              <div key={comment.id}>
                {/* Element Context */}
                {comment.elementId && (
                  <div className="mb-2 text-xs text-gray-400 flex items-center space-x-1">
                    <span>💬</span>
                    <span>on {getElementName(comment.elementId)}</span>
                  </div>
                )}
                
                <CommentComponent
                  comment={comment}
                  onReply={onReplyToComment}
                  onResolve={onResolveComment}
                  onDelete={onDeleteComment}
                  onReaction={onReactionToComment}
                  currentUser={currentUser}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span>{filteredComments.length} comments</span>
          <span>{unresolvedCount} unresolved</span>
        </div>
      </div>
    </div>
  );
};

export default CommentsPanel;