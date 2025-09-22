/**
 * Integration Details Component
 * Detailed view and settings for a specific integration
 */

import React, { useState } from 'react';
import { 
  X, 
  Settings, 
  RefreshCw, 
  ExternalLink, 
  CheckCircle, 
  AlertCircle,
  Calendar,
  Activity,
  Download,
  Upload
} from 'lucide-react';
import { 
  Integration, 
  SyncOperation, 
  IntegrationConnectionData,
  IntegrationSettings,
  INTEGRATION_CONFIGS 
} from '../../types/integrations';

interface IntegrationDetailsProps {
  integration: Integration;
  syncOperations: SyncOperation[];
  onClose: () => void;
  onConnect: (connectionData: IntegrationConnectionData) => Promise<boolean>;
  onDisconnect: () => Promise<boolean>;
  onSync: (direction?: 'import' | 'export') => Promise<SyncOperation>;
  onUpdateSettings: (settings: Partial<IntegrationSettings>) => boolean;
}

export const IntegrationDetails: React.FC<IntegrationDetailsProps> = ({
  integration,
  syncOperations,
  onClose,
  onConnect,
  onDisconnect,
  onSync,
  onUpdateSettings
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'settings' | 'history'>('overview');
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState(integration.settings);

  const config = INTEGRATION_CONFIGS[integration.service];
  const recentSyncs = syncOperations
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
    .slice(0, 10);

  const handleSettingsUpdate = () => {
    onUpdateSettings(settings);
  };

  const handleSync = async (direction?: 'import' | 'export') => {
    setIsLoading(true);
    try {
      await onSync(direction);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div className="text-3xl">{integration.icon}</div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{integration.name}</h2>
              <p className="text-gray-600">{integration.description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { key: 'overview', label: 'Overview', icon: Activity },
              { key: 'settings', label: 'Settings', icon: Settings },
              { key: 'history', label: 'Sync History', icon: Calendar }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as 'overview' | 'settings' | 'history')}
                  className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Connection Status */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Connection Status</h3>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {integration.isConnected ? (
                      <>
                        <CheckCircle size={20} className="text-green-500" />
                        <div>
                          <div className="font-medium text-green-700">Connected</div>
                          {integration.lastSyncDate && (
                            <div className="text-sm text-gray-600">
                              Last sync: {new Date(integration.lastSyncDate).toLocaleString()}
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <AlertCircle size={20} className="text-red-500" />
                        <div>
                          <div className="font-medium text-red-700">Not Connected</div>
                          <div className="text-sm text-gray-600">Connect to start syncing</div>
                        </div>
                      </>
                    )}
                  </div>
                  
                  {integration.isConnected ? (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleSync('import')}
                        disabled={isLoading}
                        className="flex items-center space-x-1 px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors disabled:opacity-50"
                      >
                        <Download size={14} />
                        <span>Import</span>
                      </button>
                      <button
                        onClick={() => handleSync('export')}
                        disabled={isLoading}
                        className="flex items-center space-x-1 px-3 py-1.5 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors disabled:opacity-50"
                      >
                        <Upload size={14} />
                        <span>Export</span>
                      </button>
                      <button
                        onClick={onDisconnect}
                        className="px-3 py-1.5 border border-red-300 text-red-600 rounded text-sm hover:bg-red-50 transition-colors"
                      >
                        Disconnect
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => onConnect({} as IntegrationConnectionData)}
                      className="px-4 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors"
                    >
                      Connect Now
                    </button>
                  )}
                </div>
              </div>

              {/* Capabilities */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Capabilities</h3>
                <div className="grid grid-cols-2 gap-3">
                  {config.capabilities.map((capability, index) => (
                    <div key={index} className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                      <CheckCircle size={16} className="text-green-500" />
                      <span className="text-sm font-medium text-gray-700 capitalize">
                        {capability.replace('-', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Setup Instructions */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Setup Instructions</h3>
                <ol className="list-decimal list-inside space-y-2">
                  {config.setupInstructions.map((instruction, index) => (
                    <li key={index} className="text-sm text-gray-700">{instruction}</li>
                  ))}
                </ol>
                <a
                  href={config.documentationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 mt-3 text-sm text-blue-600 hover:text-blue-700"
                >
                  <span>View Documentation</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Sync Settings */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Sync Settings</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Auto Sync</label>
                      <p className="text-sm text-gray-500">Automatically sync data at regular intervals</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.autoSync}
                      onChange={(e) => setSettings({ ...settings, autoSync: e.target.checked })}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Sync Interval (minutes)
                    </label>
                    <select
                      value={settings.syncInterval}
                      onChange={(e) => setSettings({ ...settings, syncInterval: parseInt(e.target.value) })}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={15}>15 minutes</option>
                      <option value={30}>30 minutes</option>
                      <option value={60}>1 hour</option>
                      <option value={120}>2 hours</option>
                      <option value={240}>4 hours</option>
                      <option value={480}>8 hours</option>
                      <option value={1440}>24 hours</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Sync Direction
                    </label>
                    <select
                      value={settings.syncDirection}
                      onChange={(e) => setSettings({ ...settings, syncDirection: e.target.value as 'import' | 'export' | 'bidirectional' })}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="import">Import only</option>
                      <option value="export">Export only</option>
                      <option value="bidirectional">Bidirectional</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Notification Settings */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Notifications</h3>
                
                <div className="space-y-3">
                  {Object.entries(settings.notifications).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between">
                      <label className="text-sm font-medium text-gray-700 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </label>
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) => setSettings({
                          ...settings,
                          notifications: { ...settings.notifications, [key]: e.target.checked }
                        })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end">
                <button
                  onClick={handleSettingsUpdate}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Save Settings
                </button>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Sync History</h3>
              
              {recentSyncs.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No sync operations yet
                </div>
              ) : (
                <div className="space-y-3">
                  {recentSyncs.map(operation => (
                    <div key={operation.id} className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {operation.status === 'completed' ? (
                            <CheckCircle size={16} className="text-green-500" />
                          ) : operation.status === 'failed' ? (
                            <AlertCircle size={16} className="text-red-500" />
                          ) : (
                            <RefreshCw size={16} className="text-blue-500 animate-spin" />
                          )}
                          <span className="font-medium text-gray-900 capitalize">
                            {operation.type} Operation
                          </span>
                        </div>
                        <span className="text-sm text-gray-500">
                          {new Date(operation.startedAt).toLocaleString()}
                        </span>
                      </div>
                      
                      {operation.result && (
                        <div className="text-sm text-gray-600">
                          {operation.result.itemsImported > 0 && (
                            <span className="mr-4">
                              ↓ {operation.result.itemsImported} imported
                            </span>
                          )}
                          {operation.result.itemsExported > 0 && (
                            <span className="mr-4">
                              ↑ {operation.result.itemsExported} exported
                            </span>
                          )}
                          {operation.result.warnings.length > 0 && (
                            <span className="text-yellow-600">
                              ⚠ {operation.result.warnings.length} warning{operation.result.warnings.length > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>
                      )}
                      
                      {operation.errors.length > 0 && (
                        <div className="mt-2 text-sm text-red-600">
                          {operation.errors.length} error{operation.errors.length > 1 ? 's' : ''} occurred
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};