/**
 * User Presence Component - Shows connected users and their activity
 */

import React from 'react';
import { User, UserPresence } from '../../types/collaboration';

interface UserPresenceProps {
  users: UserPresence[];
  currentUserId: string;
}

interface UserAvatarProps {
  user: User;
  presence: UserPresence;
  isCurrentUser: boolean;
}

const UserAvatar: React.FC<UserAvatarProps> = ({ user, presence, isCurrentUser }) => {
  const initials = user.name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const isActive = presence.lastActivity && 
    Date.now() - presence.lastActivity.getTime() < 30000; // Active within 30 seconds

  return (
    <div className="relative">
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white transition-all duration-200 ${
          isCurrentUser ? 'ring-2 ring-blue-400' : ''
        } ${isActive ? 'scale-100' : 'scale-90 opacity-70'}`}
        style={{ backgroundColor: user.color }}
        title={`${user.name}${isCurrentUser ? ' (You)' : ''}`}
      >
        {user.avatar ? (
          <img 
            src={user.avatar} 
            alt={user.name}
            className="w-full h-full rounded-full object-cover"
          />
        ) : (
          initials
        )}
      </div>
      
      {/* Active indicator */}
      <div
        className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-gray-900 transition-all duration-200 ${
          isActive ? 'bg-green-400' : 'bg-gray-500'
        }`}
      />
      
      {/* Typing indicator */}
      {presence.isTyping && (
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-400 rounded-full animate-pulse" />
      )}
    </div>
  );
};

export const UserPresenceIndicator: React.FC<UserPresenceProps> = ({ 
  users, 
  currentUserId 
}) => {
  // Mock user data for demo
  const getUserById = (userId: string): User => {
    const demoUsers: { [key: string]: User } = {
      'user-1': { id: 'user-1', name: 'You', email: 'you@example.com', color: '#6366f1', isActive: true, lastSeen: new Date() },
      'user-2': { id: 'user-2', name: 'Alice Johnson', email: 'alice@example.com', color: '#ff6b6b', isActive: true, lastSeen: new Date() },
      'user-3': { id: 'user-3', name: 'Bob Smith', email: 'bob@example.com', color: '#4ecdc4', isActive: true, lastSeen: new Date() }
    };
    
    return demoUsers[userId] || {
      id: userId,
      name: 'Unknown User',
      email: '',
      color: '#999',
      isActive: false,
      lastSeen: new Date()
    };
  };

  if (users.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-6 right-6 z-40">
      <div className="bg-gray-900/90 backdrop-blur-lg rounded-2xl border border-white/10 shadow-2xl p-3">
        <div className="flex items-center space-x-2 mb-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-white text-sm font-medium">
            {users.length} online
          </span>
        </div>
        
        <div className="flex -space-x-2">
          {users.slice(0, 5).map((presence) => {
            const user = getUserById(presence.userId);
            return (
              <UserAvatar
                key={presence.userId}
                user={user}
                presence={presence}
                isCurrentUser={presence.userId === currentUserId}
              />
            );
          })}
          
          {users.length > 5 && (
            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs text-white font-medium ml-2">
              +{users.length - 5}
            </div>
          )}
        </div>
        
        {/* User list tooltip on hover */}
        <div className="absolute top-full right-0 mt-2 bg-gray-900/95 backdrop-blur-lg rounded-lg border border-white/10 shadow-xl py-2 min-w-48 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          {users.map((presence) => {
            const user = getUserById(presence.userId);
            const isActive = presence.lastActivity && 
              Date.now() - presence.lastActivity.getTime() < 30000;
            
            return (
              <div key={presence.userId} className="px-3 py-2 flex items-center space-x-3">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium text-white"
                  style={{ backgroundColor: user.color }}
                >
                  {user.name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <div className="flex-1">
                  <div className="text-white text-sm font-medium">
                    {user.name}
                    {presence.userId === currentUserId && ' (You)'}
                  </div>
                  <div className="text-gray-400 text-xs">
                    {isActive ? 'Active now' : 'Away'}
                  </div>
                </div>
                {presence.isTyping && (
                  <div className="text-blue-400 text-xs">Typing...</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default UserPresenceIndicator;