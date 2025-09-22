/**
 * Comment Component - Individual comment with replies and reactions
 */

import React, { useState } from 'react';
import { Reply, Check, X, MoreHorizontal } from 'lucide-react';
import { Comment, User } from '../../types/collaboration';

interface CommentComponentProps {
  comment: Comment;
  onReply: (commentId: string, content: string) => void;
  onResolve: (commentId: string) => void;
  onDelete: (commentId: string) => void;
  onReaction: (commentId: string, emoji: string) => void;
  currentUser: User;
  isNested?: boolean;
}

export const CommentComponent: React.FC<CommentComponentProps> = ({
  comment,
  onReply,
  onResolve,
  onDelete,
  onReaction,
  currentUser,
  isNested = false
}) => {
  const [isReplying, setIsReplying] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [showActions, setShowActions] = useState(false);

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (replyContent.trim()) {
      onReply(comment.id, replyContent);
      setReplyContent('');
      setIsReplying(false);
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  const reactionEmojis = ['👍', '❤️', '😄', '😮', '😢', '👏'];

  return (
    <div className={`${isNested ? 'ml-8 mt-3' : 'mb-4'} group`}>
      <div className="flex space-x-3">
        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white flex-shrink-0"
          style={{ backgroundColor: comment.author.color }}
        >
          {comment.author.avatar ? (
            <img 
              src={comment.author.avatar} 
              alt={comment.author.name}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            getInitials(comment.author.name)
          )}
        </div>

        {/* Comment Content */}
        <div className="flex-1 min-w-0">
          <div
            className={`bg-gray-800 rounded-lg p-3 ${
              comment.isResolved ? 'opacity-60 border-l-4 border-green-500' : ''
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-white font-medium text-sm">
                  {comment.author.name}
                </span>
                <span className="text-gray-400 text-xs">
                  {formatTimeAgo(comment.createdAt)}
                </span>
                {comment.updatedAt && (
                  <span className="text-gray-500 text-xs">(edited)</span>
                )}
                {comment.isResolved && (
                  <span className="bg-green-600 text-white text-xs px-2 py-0.5 rounded">
                    Resolved
                  </span>
                )}
              </div>
              
              {/* Actions Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowActions(!showActions)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-white transition-opacity"
                >
                  <MoreHorizontal size={14} />
                </button>
                
                {showActions && (
                  <div className="absolute right-0 top-full mt-1 bg-gray-900 border border-gray-600 rounded-lg shadow-lg py-1 z-50 min-w-32">
                    {!comment.isResolved && (
                      <button
                        onClick={() => onResolve(comment.id)}
                        className="w-full px-3 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <Check size={14} />
                        <span>Resolve</span>
                      </button>
                    )}
                    {comment.author.id === currentUser.id && (
                      <button
                        onClick={() => onDelete(comment.id)}
                        className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-gray-700 flex items-center space-x-2"
                      >
                        <X size={14} />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="text-gray-200 text-sm whitespace-pre-wrap">
              {comment.content}
            </div>

            {/* Mentions */}
            {comment.mentions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {comment.mentions.map((mention) => (
                  <span
                    key={mention}
                    className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded"
                  >
                    @{mention}
                  </span>
                ))}
              </div>
            )}

            {/* Reactions */}
            {comment.reactions.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {comment.reactions.map((reaction) => (
                  <button
                    key={reaction.emoji}
                    onClick={() => onReaction(comment.id, reaction.emoji)}
                    className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs transition-colors ${
                      reaction.users.includes(currentUser.id)
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    <span>{reaction.emoji}</span>
                    <span>{reaction.users.length}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-4 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => setIsReplying(!isReplying)}
              className="flex items-center space-x-1 text-gray-400 hover:text-white text-xs"
            >
              <Reply size={12} />
              <span>Reply</span>
            </button>

            {/* Quick Reactions */}
            <div className="flex items-center space-x-1">
              {reactionEmojis.slice(0, 3).map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => onReaction(comment.id, emoji)}
                  className="w-6 h-6 flex items-center justify-center text-xs hover:bg-gray-700 rounded transition-colors"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Reply Form */}
          {isReplying && (
            <form onSubmit={handleReplySubmit} className="mt-3">
              <div className="flex space-x-3">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium text-white flex-shrink-0"
                  style={{ backgroundColor: currentUser.color }}
                >
                  {getInitials(currentUser.name)}
                </div>
                <div className="flex-1">
                  <textarea
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Write a reply..."
                    className="w-full bg-gray-800 text-white p-2 rounded border border-gray-600 focus:border-blue-500 focus:outline-none text-sm resize-none"
                    rows={2}
                    autoFocus
                  />
                  <div className="flex items-center space-x-2 mt-2">
                    <button
                      type="submit"
                      disabled={!replyContent.trim()}
                      className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-3 py-1 rounded text-sm transition-colors"
                    >
                      Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsReplying(false)}
                      className="text-gray-400 hover:text-white text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* Nested Replies */}
          {comment.replies.map((reply) => (
            <CommentComponent
              key={reply.id}
              comment={reply}
              onReply={onReply}
              onResolve={onResolve}
              onDelete={onDelete}
              onReaction={onReaction}
              currentUser={currentUser}
              isNested={true}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CommentComponent;