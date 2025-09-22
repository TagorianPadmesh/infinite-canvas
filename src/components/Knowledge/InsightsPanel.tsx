/**
 * Insights Panel Component - Display knowledge insights and analytics
 */

import React from 'react';
import { Lightbulb, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { KnowledgeInsight, KnowledgeLink } from '../../types/knowledge';
import { CanvasElement } from '../../types/canvas';
import { ConnectedNote } from '../../types/knowledge';

interface InsightsPanelProps {
  insights: KnowledgeInsight[];
  elements: CanvasElement[];
  links: KnowledgeLink[];
  notes: ConnectedNote[];
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({
  insights,
  elements,
  links,
  notes
}) => {
  const getPriorityIcon = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'high':
        return <AlertTriangle size={16} className="text-red-400" />;
      case 'medium':
        return <TrendingUp size={16} className="text-yellow-400" />;
      case 'low':
        return <CheckCircle size={16} className="text-green-400" />;
    }
  };

  const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'high':
        return 'border-red-500/30 bg-red-500/10';
      case 'medium':
        return 'border-yellow-500/30 bg-yellow-500/10';
      case 'low':
        return 'border-green-500/30 bg-green-500/10';
    }
  };

  // Calculate some basic analytics
  const analytics = {
    totalConnections: links.length,
    avgNotesPerElement: elements.length > 0 ? (notes.length / elements.length).toFixed(1) : '0',
    mostConnectedElement: elements.length > 0 ? 'Element #1' : 'None',
    connectionDensity: elements.length > 1 ? ((links.length / (elements.length * (elements.length - 1))) * 100).toFixed(1) : '0'
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700/50">
        <h3 className="text-lg font-medium text-white">Knowledge Insights</h3>
        <p className="text-sm text-gray-400 mt-1">
          Analytics and recommendations for your knowledge base
        </p>
      </div>

      {/* Analytics Overview */}
      <div className="p-4 border-b border-gray-700/50">
        <h4 className="text-sm font-medium text-gray-300 mb-3">Analytics Overview</h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-800/50 p-3 rounded-lg">
            <div className="text-xl font-semibold text-white">{analytics.totalConnections}</div>
            <div className="text-xs text-gray-400">Total Connections</div>
          </div>
          <div className="bg-gray-800/50 p-3 rounded-lg">
            <div className="text-xl font-semibold text-white">{analytics.avgNotesPerElement}</div>
            <div className="text-xs text-gray-400">Avg Notes/Element</div>
          </div>
          <div className="bg-gray-800/50 p-3 rounded-lg">
            <div className="text-xl font-semibold text-white">{analytics.connectionDensity}%</div>
            <div className="text-xs text-gray-400">Connection Density</div>
          </div>
          <div className="bg-gray-800/50 p-3 rounded-lg">
            <div className="text-xl font-semibold text-white">{insights.length}</div>
            <div className="text-xs text-gray-400">Active Insights</div>
          </div>
        </div>
      </div>

      {/* Insights List */}
      <div className="flex-1 overflow-y-auto">
        {insights.length === 0 ? (
          <div className="text-center text-gray-400 py-8 px-4">
            <Lightbulb size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">No insights yet</p>
            <p className="text-sm">Create more connections and content to generate insights</p>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {insights.map((insight, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border ${getPriorityColor(insight.priority)}`}
              >
                <div className="flex items-start space-x-3">
                  <div className="mt-0.5">
                    {getPriorityIcon(insight.priority)}
                  </div>
                  
                  <div className="flex-1">
                    <h5 className="text-white font-medium mb-1">{insight.title}</h5>
                    <p className="text-sm text-gray-300 mb-3">{insight.description}</p>
                    
                    {insight.elements.length > 0 && (
                      <div className="mb-3">
                        <div className="text-xs text-gray-400 mb-1">
                          Affected Elements ({insight.elements.length})
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {insight.elements.slice(0, 3).map(elementId => (
                            <span
                              key={elementId}
                              className="px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded"
                            >
                              {elementId.slice(0, 8)}...
                            </span>
                          ))}
                          {insight.elements.length > 3 && (
                            <span className="px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded">
                              +{insight.elements.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {insight.suggestions && insight.suggestions.length > 0 && (
                      <div>
                        <div className="text-xs text-gray-400 mb-1">Suggestions</div>
                        <ul className="text-sm text-gray-300 space-y-1">
                          {insight.suggestions.map((suggestion, suggestionIndex) => (
                            <li key={suggestionIndex} className="flex items-start space-x-2">
                              <span className="text-gray-500 mt-1">•</span>
                              <span>{suggestion}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-600">
                      <div className="text-xs text-gray-500">
                        Priority: <span className="capitalize">{insight.priority}</span>
                      </div>
                      {insight.actionable && (
                        <button className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded transition-colors">
                          Take Action
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InsightsPanel;