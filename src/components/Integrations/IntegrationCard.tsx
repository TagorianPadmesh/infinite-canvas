/**
 * Integration Card Component
 * Displays a single integration service card
 */

import React, { useState } from 'react';
import { 
  Settings, 
  Zap, 
  RefreshCw, 
  ExternalLink, 
  Play, 
  Pause, 
  MoreHorizontal,
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react';
import { 
  Integration, 
  SyncOperation, 
  IntegrationConnectionData,
  IntegrationSettings,
  INTEGRATION_CONFIGS 
} from '../../types/integrations';
import { User } from '../../types/collaboration';

interface IntegrationCardProps {
  integration: Integration;
  currentUser: User;
  syncOperations: SyncOperation[];
  onConnect: (connectionData: IntegrationConnectionData) => Promise<boolean>;
  onDisconnect: () => Promise<boolean>;
  onSync: (direction?: 'import' | 'export') => Promise<SyncOperation>;
  onViewDetails: () => void;
  onUpdateSettings: (settings: Partial<IntegrationSettings>) => boolean;
}

export const IntegrationCard: React.FC<IntegrationCardProps> = ({
  integration,
  currentUser,
  syncOperations,
  onConnect,
  onDisconnect,
  onSync,
  onViewDetails,
  onUpdateSettings
}) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);

  const config = INTEGRATION_CONFIGS[integration.service];
  const latestSync = syncOperations
    .filter(op => op.status === 'completed')
    .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())[0];
  const activeSync = syncOperations.find(op => op.status === 'running' || op.status === 'pending');

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      // Mock connection data - in real implementation, this would open OAuth flow
      const mockConnectionData: IntegrationConnectionData = {
        accessToken: 'mock_token_' + integration.service,
        userId: currentUser.id,
        scopes: config.capabilities
      };
      await onConnect(mockConnectionData);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleSync = async (direction?: 'import' | 'export') => {
    setIsSyncing(true);
    try {
      await onSync(direction);
    } finally {
      setIsSyncing(false);
    }
  };

  const getStatusColor = () => {
    if (!integration.isConnected) return 'text-gray-500';
    if (activeSync) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getStatusIcon = () => {
    if (!integration.isConnected) return AlertCircle;
    if (activeSync) return Clock;
    return CheckCircle;
  };

  const StatusIcon = getStatusIcon();

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow relative">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="text-3xl">{integration.icon}</div>
          <div>
            <h3 className="font-semibold text-gray-900">{integration.name}</h3>
            <p className="text-sm text-gray-600 capitalize">{integration.category.replace('-', ' ')}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <StatusIcon size={16} className={getStatusColor()} />
          <button
            onClick={() => setShowQuickActions(!showQuickActions)}
            className="p-1 text-gray-400 hover:text-gray-600 rounded"
          >
            <MoreHorizontal size={16} />
          </button>
        </div>
      </div>

      {/* Quick Actions Dropdown */}
      {showQuickActions && (
        <div className="absolute top-14 right-6 bg-white border border-gray-200 rounded-lg shadow-lg z-10 py-1 min-w-40">
          <button
            onClick={onViewDetails}
            className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
          >
            View Details
          </button>
          {integration.isConnected && (
            <>
              <button
                onClick={() => handleSync('import')}
                disabled={isSyncing}
                className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Import Data
              </button>
              <button
                onClick={() => handleSync('export')}
                disabled={isSyncing}
                className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Export Data
              </button>
              <hr className="my-1" />
              <button
                onClick={onDisconnect}
                className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
              >
                Disconnect
              </button>
            </>
          )}
        </div>
      )}

      {/* Description */}
      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{integration.description}</p>

      {/* Connection Status */}
      <div className="mb-4">
        {integration.isConnected ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium text-green-700">Connected</span>
            </div>
            {latestSync && (
              <span className="text-xs text-gray-500">
                Last sync: {new Date(latestSync.completedAt!).toLocaleDateString()}
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
            <span className="text-sm text-gray-600">Not connected</span>
          </div>
        )}
      </div>

      {/* Sync Status */}
      {activeSync && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <RefreshCw size={14} className="text-yellow-600 animate-spin" />
              <span className="text-sm font-medium text-yellow-800">
                {activeSync.type === 'import' ? 'Importing' : 'Exporting'} data...
              </span>
            </div>
            <span className="text-xs text-yellow-600">{activeSync.progress}%</span>
          </div>
          <div className="mt-2 w-full bg-yellow-200 rounded-full h-1">
            <div 
              className="bg-yellow-500 h-1 rounded-full transition-all duration-300"
              style={{ width: `${activeSync.progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Capabilities */}
      <div className="mb-4">
        <div className="flex flex-wrap gap-1">
          {config.capabilities.slice(0, 3).map((capability, index) => (
            <span 
              key={index}
              className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded"
            >
              {capability.replace('-', ' ')}
            </span>
          ))}
          {config.capabilities.length > 3 && (
            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
              +{config.capabilities.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        {integration.isConnected ? (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleSync()}
              disabled={isSyncing || !!activeSync}
              className="flex items-center space-x-1 px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSyncing ? (
                <RefreshCw size={14} className="animate-spin" />
              ) : (
                <Zap size={14} />
              )}
              <span>Sync</span>
            </button>
            
            <button
              onClick={onViewDetails}
              className="flex items-center space-x-1 px-3 py-1.5 border border-gray-300 text-gray-700 rounded text-sm hover:bg-gray-50 transition-colors"
            >
              <Settings size={14} />
              <span>Settings</span>
            </button>
          </div>
        ) : (
          <button
            onClick={handleConnect}
            disabled={isConnecting}
            className="flex items-center space-x-1 px-4 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isConnecting ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <Play size={14} />
            )}
            <span>{isConnecting ? 'Connecting...' : 'Connect'}</span>
          </button>
        )}

        <a
          href={config.documentationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
        >
          <span>Docs</span>
          <ExternalLink size={12} />
        </a>
      </div>

      {/* Click outside handler */}
      {showQuickActions && (
        <div 
          className="fixed inset-0 z-0"
          onClick={() => setShowQuickActions(false)}
        />
      )}
    </div>
  );
};