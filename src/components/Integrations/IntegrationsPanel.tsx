/**
 * Integrations Panel Component
 * Main panel for managing third-party service integrations
 */

import React, { useState } from 'react';
import { X, Search, Filter, Settings, Zap, RefreshCw, Download, Upload, Plus } from 'lucide-react';
import {
  Integration,
  IntegrationCategory,
  IntegrationFilter,
  SyncOperation,
  INTEGRATION_CONFIGS
} from '../../types/integrations';
import { User } from '../../types/collaboration';
import { IntegrationCard } from './IntegrationCard';
import { IntegrationDetails } from './IntegrationDetails';
import { SyncStatus } from './SyncStatus';

interface IntegrationsPanelProps {
  integrations: Integration[];
  filteredIntegrations: Integration[];
  connectedIntegrations: Integration[];
  syncOperations: SyncOperation[];
  activeSyncs: SyncOperation[];
  isLoading: boolean;
  currentUser: User;
  stats: {
    total: number;
    connected: number;
    byCategory: Record<IntegrationCategory, number>;
    recentSyncs: number;
  };
  
  // Actions
  onClose: () => void;
  onConnectIntegration: (integrationId: string, connectionData: any) => Promise<boolean>;
  onDisconnectIntegration: (integrationId: string) => Promise<boolean>;
  onSyncIntegration: (integrationId: string, direction?: 'import' | 'export') => Promise<SyncOperation>;
  onCancelSync: (syncId: string) => boolean;
  onUpdateSettings: (integrationId: string, settings: any) => boolean;
  onApplyFilter: (filter: IntegrationFilter) => void;
  onClearFilter: () => void;
  onSearchIntegrations: (query: string) => void;
  onRefresh: () => void;
}

export const IntegrationsPanel: React.FC<IntegrationsPanelProps> = ({
  integrations,
  filteredIntegrations,
  connectedIntegrations,
  syncOperations,
  activeSyncs,
  isLoading,
  currentUser,
  stats,
  onClose,
  onConnectIntegration,
  onDisconnectIntegration,
  onSyncIntegration,
  onCancelSync,
  onUpdateSettings,
  onApplyFilter,
  onClearFilter,
  onSearchIntegrations,
  onRefresh
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'connected' | 'available'>('all');
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentFilter, setCurrentFilter] = useState<IntegrationFilter>({});

  // Get integrations for current tab
  const getCurrentIntegrations = () => {
    switch (activeTab) {
      case 'connected':
        return connectedIntegrations;
      case 'available':
        return filteredIntegrations.filter(i => !i.isConnected);
      default:
        return filteredIntegrations;
    }
  };

  // Handle search
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearchIntegrations(query);
  };

  // Handle filter changes
  const handleFilterChange = (filter: Partial<IntegrationFilter>) => {
    const newFilter = { ...currentFilter, ...filter };
    setCurrentFilter(newFilter);
    onApplyFilter(newFilter);
  };

  // Handle clear filters
  const handleClearFilters = () => {
    setCurrentFilter({});
    setSearchQuery('');
    onClearFilter();
  };

  const displayIntegrations = getCurrentIntegrations();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl h-5/6 flex overflow-hidden">
        {/* Main Panel */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Integrations</h2>
              <p className="text-gray-600">Connect and sync with your favorite tools</p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={onRefresh}
                disabled={isLoading}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              >
                <RefreshCw size={20} className={isLoading ? 'animate-spin' : ''} />
              </button>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`p-2 rounded-lg transition-colors ${
                  showFilters
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Filter size={20} />
              </button>
              <button
                onClick={onClose}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          {/* Search and Stats */}
          <div className="p-6 border-b border-gray-200">
            {/* Search Bar */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search integrations..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 mb-4">
              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                <div className="text-sm text-blue-600">Total</div>
              </div>
              <div className="bg-green-50 p-3 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{stats.connected}</div>
                <div className="text-sm text-green-600">Connected</div>
              </div>
              <div className="bg-yellow-50 p-3 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">{activeSyncs.length}</div>
                <div className="text-sm text-yellow-600">Syncing</div>
              </div>
              <div className="bg-purple-50 p-3 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{stats.recentSyncs}</div>
                <div className="text-sm text-purple-600">Recent</div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
              {[
                { key: 'all', label: 'All Integrations', count: integrations.length },
                { key: 'connected', label: 'Connected', count: connectedIntegrations.length },
                { key: 'available', label: 'Available', count: integrations.length - connectedIntegrations.length }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.key
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="p-6 border-b border-gray-200 bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={currentFilter.categories?.[0] || ''}
                    onChange={(e) => handleFilterChange({ categories: e.target.value ? [e.target.value as IntegrationCategory] : undefined })}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Categories</option>
                    <option value="productivity">Productivity</option>
                    <option value="cloud-storage">Cloud Storage</option>
                    <option value="communication">Communication</option>
                    <option value="project-management">Project Management</option>
                    <option value="development">Development</option>
                  </select>
                </div>

                {/* Connection Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={currentFilter.connected === undefined ? '' : currentFilter.connected.toString()}
                    onChange={(e) => handleFilterChange({ 
                      connected: e.target.value === '' ? undefined : e.target.value === 'true' 
                    })}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Status</option>
                    <option value="true">Connected</option>
                    <option value="false">Not Connected</option>
                  </select>
                </div>

                {/* Clear Filters */}
                <div className="flex items-end">
                  <button
                    onClick={handleClearFilters}
                    className="w-full px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Integrations Grid */}
          <div className="flex-1 p-6 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : displayIntegrations.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Zap size={48} className="mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No integrations found</h3>
                <p className="text-gray-600">
                  {searchQuery || Object.keys(currentFilter).length > 0
                    ? 'Try adjusting your search or filters'
                    : 'Start by connecting your first integration!'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayIntegrations.map(integration => (
                  <IntegrationCard
                    key={integration.id}
                    integration={integration}
                    currentUser={currentUser}
                    syncOperations={syncOperations.filter(op => op.integrationId === integration.id)}
                    onConnect={(connectionData) => onConnectIntegration(integration.id, connectionData)}
                    onDisconnect={() => onDisconnectIntegration(integration.id)}
                    onSync={(direction) => onSyncIntegration(integration.id, direction)}
                    onViewDetails={() => setSelectedIntegration(integration)}
                    onUpdateSettings={(settings) => onUpdateSettings(integration.id, settings)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sync Status Sidebar */}
        {activeSyncs.length > 0 && (
          <div className="w-80 border-l border-gray-200 bg-gray-50">
            <SyncStatus
              syncOperations={activeSyncs}
              onCancel={onCancelSync}
              onViewDetails={() => {}}
            />
          </div>
        )}
      </div>

      {/* Integration Details Modal */}
      {selectedIntegration && (
        <IntegrationDetails
          integration={selectedIntegration}
          syncOperations={syncOperations.filter(op => op.integrationId === selectedIntegration.id)}
          onClose={() => setSelectedIntegration(null)}
          onConnect={(connectionData) => onConnectIntegration(selectedIntegration.id, connectionData)}
          onDisconnect={() => onDisconnectIntegration(selectedIntegration.id)}
          onSync={(direction) => onSyncIntegration(selectedIntegration.id, direction)}
          onUpdateSettings={(settings) => onUpdateSettings(selectedIntegration.id, settings)}
        />
      )}
    </div>
  );
};