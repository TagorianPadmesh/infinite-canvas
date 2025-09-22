/**
 * Collaboration Status Component - Shows connection status and collaboration info
 */

import React from 'react';
import { Wifi, WifiOff, Users, MessageSquare } from 'lucide-react';

interface CollaborationStatusProps {
  isConnected: boolean;
  userCount: number;
  hasUnreadComments?: boolean;
  onToggleComments?: () => void;
}

export const CollaborationStatus: React.FC<CollaborationStatusProps> = ({
  isConnected,
  userCount,
  hasUnreadComments = false,
  onToggleComments
}) => {
  return (
    <div className="fixed bottom-6 left-6 z-40">
      <div className="flex items-center space-x-3">
        {/* Connection Status */}
        <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg backdrop-blur-lg border shadow-lg ${
          isConnected 
            ? 'bg-green-900/50 border-green-500/30 text-green-300'
            : 'bg-red-900/50 border-red-500/30 text-red-300'
        }`}>
          {isConnected ? (
            <Wifi size={16} />
          ) : (
            <WifiOff size={16} />
          )}
          <span className="text-sm font-medium">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>

        {/* User Count */}
        {isConnected && userCount > 0 && (
          <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-blue-900/50 backdrop-blur-lg border border-blue-500/30 text-blue-300 shadow-lg">
            <Users size={16} />
            <span className="text-sm font-medium">
              {userCount} {userCount === 1 ? 'user' : 'users'}
            </span>
          </div>
        )}

        {/* Comments Button */}
        {onToggleComments && (
          <button
            onClick={onToggleComments}
            className={`relative flex items-center space-x-2 px-3 py-2 rounded-lg backdrop-blur-lg border shadow-lg transition-colors ${
              hasUnreadComments
                ? 'bg-purple-900/50 border-purple-500/30 text-purple-300 hover:bg-purple-800/50'
                : 'bg-gray-900/50 border-gray-500/30 text-gray-300 hover:bg-gray-800/50'
            }`}
          >
            <MessageSquare size={16} />
            <span className="text-sm font-medium">Comments</span>
            
            {hasUnreadComments && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-purple-500 rounded-full animate-pulse" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default CollaborationStatus;