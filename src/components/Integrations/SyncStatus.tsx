/**
 * Sync Status Component
 * Shows active sync operations in sidebar
 */

import React from 'react';
import { RefreshCw, X, AlertCircle, CheckCircle } from 'lucide-react';
import { SyncOperation } from '../../types/integrations';

interface SyncStatusProps {
  syncOperations: SyncOperation[];
  onCancel: (syncId: string) => boolean;
  onViewDetails: (syncId: string) => void;
}

export const SyncStatus: React.FC<SyncStatusProps> = ({
  syncOperations,
  onCancel,
  onViewDetails
}) => {
  if (syncOperations.length === 0) {
    return null;
  }

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Syncs</h3>
      
      <div className="space-y-3">
        {syncOperations.map(operation => (
          <div key={operation.id} className="bg-white border border-gray-200 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                {operation.status === 'running' ? (
                  <RefreshCw size={16} className="text-blue-600 animate-spin" />
                ) : operation.status === 'completed' ? (
                  <CheckCircle size={16} className="text-green-600" />
                ) : (
                  <AlertCircle size={16} className="text-red-600" />
                )}
                <span className="text-sm font-medium text-gray-900">
                  {operation.type === 'import' ? 'Import' : 'Export'}
                </span>
              </div>
              
              {operation.status === 'running' && (
                <button
                  onClick={() => onCancel(operation.id)}
                  className="p-1 text-gray-400 hover:text-red-600 rounded"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="mb-2">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Progress</span>
                <span>{operation.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1">
                <div 
                  className={`h-1 rounded-full transition-all duration-300 ${
                    operation.status === 'completed' ? 'bg-green-500' :
                    operation.status === 'failed' ? 'bg-red-500' : 'bg-blue-500'
                  }`}
                  style={{ width: `${operation.progress}%` }}
                ></div>
              </div>
            </div>

            <div className="text-xs text-gray-500">
              {operation.status === 'completed' && operation.result && (
                <div>
                  {operation.result.itemsImported > 0 && (
                    <span className="text-green-600">
                      {operation.result.itemsImported} imported
                    </span>
                  )}
                  {operation.result.itemsExported > 0 && (
                    <span className="text-blue-600">
                      {operation.result.itemsExported} exported
                    </span>
                  )}
                </div>
              )}
              
              {operation.errors.length > 0 && (
                <div className="text-red-600">
                  {operation.errors.length} error{operation.errors.length > 1 ? 's' : ''}
                </div>
              )}
              
              <div className="mt-1">
                Started: {new Date(operation.startedAt).toLocaleTimeString()}
              </div>
            </div>

            <button
              onClick={() => onViewDetails(operation.id)}
              className="mt-2 text-xs text-blue-600 hover:text-blue-700"
            >
              View Details
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};