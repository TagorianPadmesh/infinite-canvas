/**
 * Links Manager Component - Manage bi-directional links between elements
 */

import React, { useState } from 'react';
import { Link2, Plus, Trash2, ArrowRight, ArrowLeftRight, Target, Zap } from 'lucide-react';
import { KnowledgeLink } from '../../types/knowledge';
import { CanvasElement } from '../../types/canvas';

interface LinksManagerProps {
  links: KnowledgeLink[];
  elements: CanvasElement[];
  selectedElementId?: string;
  onCreateLink: (sourceId: string, targetId: string, type: KnowledgeLink['type'], label?: string) => void;
  onDeleteLink: (linkId: string) => void;
}

interface CreateLinkFormData {
  sourceElementId: string;
  targetElementId: string;
  type: KnowledgeLink['type'];
  label: string;
}

const LINK_TYPES: { value: KnowledgeLink['type']; label: string; icon: React.ReactNode; description: string }[] = [
  {
    value: 'reference',
    label: 'Reference',
    icon: <ArrowRight size={14} />,
    description: 'One element references or cites another'
  },
  {
    value: 'dependency',
    label: 'Dependency',
    icon: <Target size={14} />,
    description: 'One element depends on another'
  },
  {
    value: 'similarity',
    label: 'Similarity',
    icon: <ArrowLeftRight size={14} />,
    description: 'Elements are similar or related'
  },
  {
    value: 'hierarchy',
    label: 'Hierarchy',
    icon: <Zap size={14} />,
    description: 'Parent-child relationship'
  },
  {
    value: 'custom',
    label: 'Custom',
    icon: <Link2 size={14} />,
    description: 'Custom relationship type'
  }
];

export const LinksManager: React.FC<LinksManagerProps> = ({
  links,
  elements,
  selectedElementId,
  onCreateLink,
  onDeleteLink
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState<CreateLinkFormData>({
    sourceElementId: selectedElementId || '',
    targetElementId: '',
    type: 'reference',
    label: ''
  });

  const filteredLinks = selectedElementId 
    ? links.filter(link => link.sourceElementId === selectedElementId || link.targetElementId === selectedElementId)
    : links;

  const handleCreateLink = () => {
    if (formData.sourceElementId && formData.targetElementId && formData.sourceElementId !== formData.targetElementId) {
      onCreateLink(
        formData.sourceElementId,
        formData.targetElementId,
        formData.type,
        formData.label.trim() || undefined
      );
      
      resetForm();
    }
  };

  const resetForm = () => {
    setShowCreateForm(false);
    setFormData({
      sourceElementId: selectedElementId || '',
      targetElementId: '',
      type: 'reference',
      label: ''
    });
  };

  const getElementName = (elementId: string) => {
    const element = elements.find(el => el.id === elementId);
    return element ? `${element.type} (${elementId.slice(0, 8)})` : elementId;
  };

  const getLinkTypeInfo = (type: KnowledgeLink['type']) => {
    return LINK_TYPES.find(lt => lt.value === type) || LINK_TYPES[0];
  };

  const getStrengthColor = (strength: number) => {
    if (strength >= 0.8) return 'text-green-400';
    if (strength >= 0.6) return 'text-yellow-400';
    if (strength >= 0.4) return 'text-orange-400';
    return 'text-red-400';
  };

  const getStrengthLabel = (strength: number) => {
    if (strength >= 0.8) return 'Strong';
    if (strength >= 0.6) return 'Medium';
    if (strength >= 0.4) return 'Weak';
    return 'Very Weak';
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700/50">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-white">Links</h3>
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
            disabled={elements.length < 2}
          >
            <Plus size={14} />
            <span>New Link</span>
          </button>
        </div>

        {selectedElementId && (
          <div className="mt-3 p-3 bg-gray-800/50 rounded-lg">
            <div className="text-sm text-gray-300">
              Links for: <span className="text-white font-medium">{getElementName(selectedElementId)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <div className="p-4 border-b border-gray-700/50 bg-gray-800/30">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Source Element
              </label>
              <select
                value={formData.sourceElementId}
                onChange={(e) => setFormData({ ...formData, sourceElementId: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                disabled={!!selectedElementId}
              >
                <option value="">Select source element...</option>
                {elements.map(element => (
                  <option key={element.id} value={element.id}>
                    {getElementName(element.id)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Target Element
              </label>
              <select
                value={formData.targetElementId}
                onChange={(e) => setFormData({ ...formData, targetElementId: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Select target element...</option>
                {elements
                  .filter(element => element.id !== formData.sourceElementId)
                  .map(element => (
                    <option key={element.id} value={element.id}>
                      {getElementName(element.id)}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Link Type
              </label>
              <div className="space-y-2">
                {LINK_TYPES.map(linkType => (
                  <label
                    key={linkType.value}
                    className="flex items-center space-x-3 p-2 rounded-lg cursor-pointer hover:bg-gray-700/50"
                  >
                    <input
                      type="radio"
                      name="linkType"
                      value={linkType.value}
                      checked={formData.type === linkType.value}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as KnowledgeLink['type'] })}
                      className="w-4 h-4 text-green-500 bg-gray-700 border-gray-600 focus:ring-green-500"
                    />
                    <div className="text-gray-300">{linkType.icon}</div>
                    <div className="flex-1">
                      <div className="text-white font-medium">{linkType.label}</div>
                      <div className="text-sm text-gray-400">{linkType.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Label (Optional)
              </label>
              <input
                type="text"
                value={formData.label}
                onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                placeholder="Describe the relationship..."
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div className="flex space-x-2">
              <button
                onClick={handleCreateLink}
                className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                disabled={!formData.sourceElementId || !formData.targetElementId || formData.sourceElementId === formData.targetElementId}
              >
                Create Link
              </button>
              <button
                onClick={resetForm}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Links List */}
      <div className="flex-1 overflow-y-auto">
        {filteredLinks.length === 0 ? (
          <div className="text-center text-gray-400 py-8 px-4">
            <Link2 size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">No links yet</p>
            <p className="text-sm">
              {selectedElementId 
                ? 'Create links to connect this element with others'
                : 'Create links to establish relationships between elements'
              }
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {filteredLinks.map(link => {
              const linkTypeInfo = getLinkTypeInfo(link.type);
              const isOutgoing = link.sourceElementId === selectedElementId;
              const relatedElementId = isOutgoing ? link.targetElementId : link.sourceElementId;
              const direction = isOutgoing ? 'to' : 'from';
              
              return (
                <div
                  key={link.id}
                  className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 hover:bg-gray-800/70 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="text-gray-300">{linkTypeInfo.icon}</div>
                      <div className="text-white font-medium">{linkTypeInfo.label}</div>
                      {link.label && (
                        <span className="text-sm text-gray-400">({link.label})</span>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <div className={`text-xs font-medium ${getStrengthColor(link.strength)}`}>
                        {getStrengthLabel(link.strength)}
                      </div>
                      <button
                        onClick={() => onDeleteLink(link.id)}
                        className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                        title="Delete link"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {selectedElementId ? (
                    <div className="text-sm text-gray-300">
                      <span className="text-gray-400">{direction}:</span> {getElementName(relatedElementId)}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-300 flex items-center space-x-2">
                      <span>{getElementName(link.sourceElementId)}</span>
                      <ArrowRight size={14} className="text-gray-400" />
                      <span>{getElementName(link.targetElementId)}</span>
                    </div>
                  )}

                  <div className="text-xs text-gray-500 mt-2">
                    Created {link.createdAt.toLocaleDateString()} • Strength: {Math.round(link.strength * 100)}%
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default LinksManager;