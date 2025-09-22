/**
 * Tag Manager Component - Manage tags for elements
 */

import React, { useState } from 'react';
import { Tag as TagIcon, Plus, X, Edit2, Hash } from 'lucide-react';
import { Tag } from '../../types/knowledge';
import { CanvasElement } from '../../types/canvas';

interface TagManagerProps {
  tags: Tag[];
  elements: CanvasElement[];
  selectedElementId?: string;
  onCreateTag: (name: string, color: string, description?: string, category?: string) => void;
  onUpdateTag: (tagId: string, updates: Partial<Tag>) => void;
  onDeleteTag: (tagId: string) => void;
  onTagElement: (elementId: string, tagIds: string[]) => void;
  onUntagElement: (elementId: string, tagIds: string[]) => void;
}

interface CreateTagFormData {
  name: string;
  color: string;
  description: string;
  category: string;
}

const PRESET_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308',
  '#84cc16', '#22c55e', '#10b981', '#14b8a6',
  '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
  '#8b5cf6', '#a855f7', '#d946ef', '#ec4899'
];

const PRESET_CATEGORIES = [
  'Priority', 'Type', 'Status', 'Project', 'Team', 'Custom'
];

export const TagManager: React.FC<TagManagerProps> = ({
  tags,
  elements,
  selectedElementId,
  onCreateTag,
  onUpdateTag,
  onDeleteTag,
  onTagElement,
  onUntagElement
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [formData, setFormData] = useState<CreateTagFormData>({
    name: '',
    color: PRESET_COLORS[0],
    description: '',
    category: 'Custom'
  });

  const selectedElement = selectedElementId ? elements.find(el => el.id === selectedElementId) : null;

  const handleCreateTag = () => {
    if (formData.name.trim()) {
      onCreateTag(
        formData.name.trim(),
        formData.color,
        formData.description.trim() || undefined,
        formData.category
      );
      
      setFormData({
        name: '',
        color: PRESET_COLORS[0],
        description: '',
        category: 'Custom'
      });
      setShowCreateForm(false);
    }
  };

  const handleUpdateTag = () => {
    if (editingTag && formData.name.trim()) {
      onUpdateTag(editingTag.id, {
        name: formData.name.trim(),
        color: formData.color,
        description: formData.description.trim() || undefined,
        category: formData.category
      });
      
      setEditingTag(null);
      setShowCreateForm(false);
    }
  };

  const startEditing = (tag: Tag) => {
    setEditingTag(tag);
    setFormData({
      name: tag.name,
      color: tag.color,
      description: tag.description || '',
      category: tag.category || 'Custom'
    });
    setShowCreateForm(true);
  };

  const cancelEditing = () => {
    setEditingTag(null);
    setShowCreateForm(false);
    setFormData({
      name: '',
      color: PRESET_COLORS[0],
      description: '',
      category: 'Custom'
    });
  };

  const handleTagElement = (tagId: string, isCurrentlyTagged: boolean) => {
    if (!selectedElementId) return;

    if (isCurrentlyTagged) {
      onUntagElement(selectedElementId, [tagId]);
    } else {
      onTagElement(selectedElementId, [tagId]);
    }
  };

  // Group tags by category
  const tagsByCategory = tags.reduce((acc, tag) => {
    const category = tag.category || 'Uncategorized';
    if (!acc[category]) acc[category] = [];
    acc[category].push(tag);
    return acc;
  }, {} as Record<string, Tag[]>);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700/50">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-white">Tags</h3>
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
          >
            <Plus size={14} />
            <span>New Tag</span>
          </button>
        </div>

        {selectedElement && (
          <div className="mt-3 p-3 bg-gray-800/50 rounded-lg">
            <div className="text-sm text-gray-300 mb-2">
              Selected: <span className="text-white font-medium">{selectedElement.type}</span>
            </div>
            <div className="text-xs text-gray-400">
              Click tags below to add/remove from this element
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <div className="p-4 border-b border-gray-700/50 bg-gray-800/30">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Tag Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter tag name..."
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {PRESET_CATEGORIES.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Color
              </label>
              <div className="grid grid-cols-8 gap-2">
                {PRESET_COLORS.map(color => (
                  <button
                    key={color}
                    onClick={() => setFormData({ ...formData, color })}
                    className={`w-6 h-6 rounded-lg border-2 transition-all ${
                      formData.color === color ? 'border-white scale-110' : 'border-gray-600'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Description (Optional)
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Tag description..."
                rows={2}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              />
            </div>

            <div className="flex space-x-2">
              <button
                onClick={editingTag ? handleUpdateTag : handleCreateTag}
                className="flex-1 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
              >
                {editingTag ? 'Update Tag' : 'Create Tag'}
              </button>
              <button
                onClick={cancelEditing}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tags List */}
      <div className="flex-1 overflow-y-auto p-4">
        {Object.keys(tagsByCategory).length === 0 ? (
          <div className="text-center text-gray-400 py-8">
            <TagIcon size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">No tags yet</p>
            <p className="text-sm">Create your first tag to start organizing elements</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(tagsByCategory).map(([category, categoryTags]) => (
              <div key={category}>
                <h4 className="text-sm font-medium text-gray-400 mb-3 flex items-center">
                  <Hash size={14} className="mr-1" />
                  {category}
                  <span className="ml-2 text-xs bg-gray-700 px-2 py-0.5 rounded-full">
                    {categoryTags.length}
                  </span>
                </h4>
                
                <div className="space-y-2">
                  {categoryTags.map(tag => {
                    const isElementTagged = selectedElementId && 
                      tags.find(t => t.id === tag.id); // This would need actual tagging data
                    
                    return (
                      <div
                        key={tag.id}
                        className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                          selectedElementId 
                            ? 'cursor-pointer hover:bg-gray-800/50 border-gray-600'
                            : 'border-gray-700'
                        }`}
                        onClick={() => selectedElementId && handleTagElement(tag.id, !!isElementTagged)}
                      >
                        <div className="flex items-center space-x-3">
                          <div
                            className="w-4 h-4 rounded-full border-2 border-gray-600"
                            style={{ backgroundColor: tag.color }}
                          />
                          <div className="flex-1">
                            <div className="text-white font-medium">{tag.name}</div>
                            {tag.description && (
                              <div className="text-sm text-gray-400">{tag.description}</div>
                            )}
                            <div className="text-xs text-gray-500 mt-1">
                              Used {tag.usage} time{tag.usage !== 1 ? 's' : ''}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1">
                          {selectedElementId && (
                            <div className={`w-3 h-3 rounded-full border ${
                              isElementTagged ? 'bg-green-500 border-green-500' : 'border-gray-500'
                            }`} />
                          )}
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              startEditing(tag);
                            }}
                            className="p-1 text-gray-400 hover:text-white transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                          
                          {!tag.isSystem && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteTag(tag.id);
                              }}
                              className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TagManager;