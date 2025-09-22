/**
 * Integrations Hook
 * Provides state management for third-party service integrations
 */

import { useState, useEffect, useCallback } from 'react';
import { integrationsService } from '../services/integrationsService';
import {
  Integration,
  IntegrationService,
  IntegrationCategory,
  IntegrationConnectionData,
  IntegrationSettings,
  SyncOperation,
  IntegrationFilter,
  IntegrationEventData,
  IntegrationEvent,
  ExportOptions,
  ImportOptions
} from '../types/integrations';
import { CanvasElement } from '../types/canvas';
import { User } from '../types/collaboration';

interface UseIntegrationsProps {
  currentUser: User;
  onElementsAdded?: (elements: CanvasElement[]) => void;
  onNotification?: (message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

interface UseIntegrationsReturn {
  // State
  integrations: Integration[];
  filteredIntegrations: Integration[];
  connectedIntegrations: Integration[];
  syncOperations: SyncOperation[];
  activeSyncs: SyncOperation[];
  isLoading: boolean;
  stats: {
    total: number;
    connected: number;
    byCategory: Record<IntegrationCategory, number>;
    recentSyncs: number;
  };

  // Integration Management
  connectIntegration: (integrationId: string, connectionData: IntegrationConnectionData) => Promise<boolean>;
  disconnectIntegration: (integrationId: string) => Promise<boolean>;
  updateSettings: (integrationId: string, settings: Partial<IntegrationSettings>) => boolean;
  getIntegrationById: (id: string) => Integration | null;
  getIntegrationsByCategory: (category: IntegrationCategory) => Integration[];

  // Synchronization
  syncIntegration: (integrationId: string, direction?: 'import' | 'export') => Promise<SyncOperation>;
  cancelSync: (syncId: string) => boolean;
  getSyncHistory: (integrationId?: string) => SyncOperation[];

  // Filtering
  applyFilter: (filter: IntegrationFilter) => void;
  clearFilter: () => void;
  searchIntegrations: (query: string) => void;

  // Data Management
  exportIntegrationData: (integrationId: string, options: ExportOptions) => string;
  importIntegrationData: (data: string, options: ImportOptions) => Promise<boolean>;

  // Utility
  refreshIntegrations: () => void;
}

export const useIntegrations = ({ 
  currentUser, 
  onElementsAdded, 
  onNotification 
}: UseIntegrationsProps): UseIntegrationsReturn => {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [filteredIntegrations, setFilteredIntegrations] = useState<Integration[]>([]);
  const [syncOperations, setSyncOperations] = useState<SyncOperation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentFilter, setCurrentFilter] = useState<IntegrationFilter>({});
  const [stats, setStats] = useState(integrationsService.getIntegrationStats());

  // Initialize integrations
  useEffect(() => {
    const allIntegrations = integrationsService.getAllIntegrations();
    setIntegrations(allIntegrations);
    setFilteredIntegrations(allIntegrations);
    setSyncOperations(integrationsService.getSyncOperations());
    setStats(integrationsService.getIntegrationStats());
  }, []);

  // Set up event listeners
  useEffect(() => {
    const handleConnectionEstablished = (data: IntegrationEventData) => {
      refreshIntegrations();
      onNotification?.('Integration connected successfully', 'success');
    };

    const handleConnectionLost = (data: IntegrationEventData) => {
      refreshIntegrations();
      onNotification?.('Integration disconnected', 'info');
    };

    const handleSyncStarted = (data: IntegrationEventData) => {
      const operation = data.data as SyncOperation;
      setSyncOperations(prev => [...prev.filter(op => op.id !== operation.id), operation]);
      onNotification?.(`Sync started for ${getIntegrationName(data.integrationId)}`, 'info');
    };

    const handleSyncCompleted = (data: IntegrationEventData) => {
      const operation = data.data as SyncOperation;
      setSyncOperations(prev => prev.map(op => op.id === operation.id ? operation : op));
      
      // Add imported elements to canvas
      if (operation.result?.elementsCreated && onElementsAdded) {
        onElementsAdded(operation.result.elementsCreated);
      }
      
      refreshIntegrations();
      onNotification?.(`Sync completed: ${operation.result?.itemsImported || 0} items imported`, 'success');
    };

    const handleSyncFailed = (data: IntegrationEventData) => {
      const operation = data.data as SyncOperation;
      setSyncOperations(prev => prev.map(op => op.id === operation.id ? operation : op));
      onNotification?.(`Sync failed for ${getIntegrationName(data.integrationId)}`, 'error');
    };

    const handleErrorOccurred = (data: IntegrationEventData) => {
      onNotification?.(data.error || 'An integration error occurred', 'error');
    };

    // Register event listeners
    integrationsService.on('connection-established', handleConnectionEstablished);
    integrationsService.on('connection-lost', handleConnectionLost);
    integrationsService.on('sync-started', handleSyncStarted);
    integrationsService.on('sync-completed', handleSyncCompleted);
    integrationsService.on('sync-failed', handleSyncFailed);
    integrationsService.on('error-occurred', handleErrorOccurred);

    // Cleanup
    return () => {
      integrationsService.off('connection-established', handleConnectionEstablished);
      integrationsService.off('connection-lost', handleConnectionLost);
      integrationsService.off('sync-started', handleSyncStarted);
      integrationsService.off('sync-completed', handleSyncCompleted);
      integrationsService.off('sync-failed', handleSyncFailed);
      integrationsService.off('error-occurred', handleErrorOccurred);
    };
  }, [onElementsAdded, onNotification]);

  // Update filtered integrations when filter changes
  useEffect(() => {
    const filtered = integrationsService.getIntegrationsByFilter(currentFilter);
    setFilteredIntegrations(filtered);
  }, [integrations, currentFilter]);

  // Helper function to get integration name
  const getIntegrationName = (integrationId: string): string => {
    const integration = integrationsService.getIntegrationById(integrationId);
    return integration?.name || 'Unknown Integration';
  };

  // Integration Management
  const connectIntegration = useCallback(async (integrationId: string, connectionData: IntegrationConnectionData): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await integrationsService.connectIntegration(integrationId, connectionData);
      if (success) {
        refreshIntegrations();
      }
      return success;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disconnectIntegration = useCallback(async (integrationId: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await integrationsService.disconnectIntegration(integrationId);
      if (success) {
        refreshIntegrations();
      }
      return success;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateSettings = useCallback((integrationId: string, settings: Partial<IntegrationSettings>): boolean => {
    const success = integrationsService.updateIntegrationSettings(integrationId, settings);
    if (success) {
      refreshIntegrations();
    }
    return success;
  }, []);

  const getIntegrationById = useCallback((id: string): Integration | null => {
    return integrationsService.getIntegrationById(id);
  }, []);

  const getIntegrationsByCategory = useCallback((category: IntegrationCategory): Integration[] => {
    return integrationsService.getIntegrationsByCategory(category);
  }, []);

  // Synchronization
  const syncIntegration = useCallback(async (integrationId: string, direction?: 'import' | 'export'): Promise<SyncOperation> => {
    setIsLoading(true);
    try {
      const operation = await integrationsService.syncIntegration(integrationId, { direction });
      return operation;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cancelSync = useCallback((syncId: string): boolean => {
    return integrationsService.cancelSyncOperation(syncId);
  }, []);

  const getSyncHistory = useCallback((integrationId?: string): SyncOperation[] => {
    return integrationsService.getSyncOperations(integrationId);
  }, []);

  // Filtering
  const applyFilter = useCallback((filter: IntegrationFilter) => {
    setCurrentFilter(filter);
  }, []);

  const clearFilter = useCallback(() => {
    setCurrentFilter({});
  }, []);

  const searchIntegrations = useCallback((query: string) => {
    if (!query.trim()) {
      setCurrentFilter({});
    } else {
      // Filter by name or description containing the query
      const filtered = integrations.filter(integration =>
        integration.name.toLowerCase().includes(query.toLowerCase()) ||
        integration.description.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredIntegrations(filtered);
    }
  }, [integrations]);

  // Data Management
  const exportIntegrationData = useCallback((integrationId: string, options: ExportOptions): string => {
    return integrationsService.exportIntegrationData(integrationId, options);
  }, []);

  const importIntegrationData = useCallback(async (data: string, options: ImportOptions): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await integrationsService.importIntegrationData(data, options);
      if (success) {
        refreshIntegrations();
      }
      return success;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Utility
  const refreshIntegrations = useCallback(() => {
    const allIntegrations = integrationsService.getAllIntegrations();
    setIntegrations(allIntegrations);
    setSyncOperations(integrationsService.getSyncOperations());
    setStats(integrationsService.getIntegrationStats());
  }, []);

  // Computed values
  const connectedIntegrations = integrations.filter(i => i.isConnected);
  const activeSyncs = syncOperations.filter(op => op.status === 'running' || op.status === 'pending');

  return {
    // State
    integrations,
    filteredIntegrations,
    connectedIntegrations,
    syncOperations,
    activeSyncs,
    isLoading,
    stats,

    // Integration Management
    connectIntegration,
    disconnectIntegration,
    updateSettings,
    getIntegrationById,
    getIntegrationsByCategory,

    // Synchronization
    syncIntegration,
    cancelSync,
    getSyncHistory,

    // Filtering
    applyFilter,
    clearFilter,
    searchIntegrations,

    // Data Management
    exportIntegrationData,
    importIntegrationData,

    // Utility
    refreshIntegrations
  };
};