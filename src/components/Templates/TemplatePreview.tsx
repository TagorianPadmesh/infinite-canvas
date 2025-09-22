/**
 * Template Preview Component
 * Shows a detailed preview of a template with metadata and preview canvas
 */

import React, { useState } from 'react';
import { X, Star, Download, User, Calendar, Clock, Target, Tag, TrendingUp, Zap } from 'lucide-react';
import { Template, TEMPLATE_CATEGORIES } from '../../types/templates';

interface TemplatePreviewProps {
  template: Template;
  onClose: () => void;
  onUse: () => void;
  onRate: (rating: number) => void;
}

export const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  template,
  onClose,
  onUse,
  onRate
}) => {
  const [userRating, setUserRating] = useState(0);
  const categoryInfo = TEMPLATE_CATEGORIES[template.category];

  const StarRating: React.FC<{ rating: number; onRate?: (rating: number) => void; readonly?: boolean }> = ({ 
    rating, 
    onRate,
    readonly = false 
  }) => (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => !readonly && onRate?.(star)}
          disabled={readonly}
          className={`${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} transition-transform`}
        >
          <Star
            size={16}
            className={star <= rating ? 'text-yellow-500 fill-current' : 'text-gray-300'}
          />
        </button>
      ))}
    </div>
  );

  const handleRate = (rating: number) => {
    setUserRating(rating);
    onRate(rating);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div 
              className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl text-white"
              style={{ backgroundColor: categoryInfo.color }}
            >
              {categoryInfo.icon}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{template.name}</h2>
              <p className="text-gray-600">{template.description}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex">
          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            {/* Preview Canvas */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Preview</h3>
              <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <div className="text-6xl mb-4">{categoryInfo.icon}</div>
                <p className="text-gray-600 mb-2">Template Preview</p>
                <p className="text-sm text-gray-500">
                  {template.elements.length} elements • {template.category} template
                </p>
              </div>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Basic Info */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Template Details</h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <span 
                      className="px-2 py-1 text-xs rounded-full text-white"
                      style={{ backgroundColor: categoryInfo.color }}
                    >
                      {categoryInfo.label}
                    </span>
                    <span className={`px-2 py-1 text-xs rounded-full capitalize ${getDifficultyColor(template.difficulty)}`}>
                      {template.difficulty}
                    </span>
                    {template.isBuiltIn && (
                      <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                        Built-in
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <User size={16} />
                    <span>{template.author}</span>
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Calendar size={16} />
                    <span>{new Date(template.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <TrendingUp size={16} />
                    <span>{template.usageCount} uses</span>
                  </div>

                  {template.metadata?.estimatedTime && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Clock size={16} />
                      <span>{template.metadata.estimatedTime} minutes</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Advanced Info */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Additional Info</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Elements</label>
                    <p className="text-sm text-gray-600">{template.elements.length} canvas elements</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Rating</label>
                    <div className="flex items-center space-x-2">
                      <StarRating rating={template.rating} readonly />
                      <span className="text-sm text-gray-600">({template.rating.toFixed(1)})</span>
                    </div>
                  </div>

                  {template.metadata?.targetAudience && template.metadata.targetAudience.length > 0 && (
                    <div>
                      <label className="text-sm font-medium text-gray-700">Target Audience</label>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {template.metadata.targetAudience.map((audience, index) => (
                          <span key={index} className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded">
                            <Target size={10} className="inline mr-1" />
                            {audience}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Tags */}
            {template.tags.length > 0 && (
              <div className="mb-6">
                <h4 className="text-md font-semibold text-gray-900 mb-3">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {template.tags.map((tag, index) => (
                    <span key={index} className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                      <Tag size={12} />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Usage Instructions */}
            <div className="mb-6">
              <h4 className="text-md font-semibold text-gray-900 mb-3">How to Use</h4>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Zap className="text-blue-600 mt-1" size={16} />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-2">Quick Start:</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Click "Use Template" to apply this template to your canvas</li>
                      <li>The template elements will be added to your current workspace</li>
                      <li>Customize the elements to fit your specific needs</li>
                      <li>Save your work as a new template if desired</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>

            {/* Rate this Template */}
            <div>
              <h4 className="text-md font-semibold text-gray-900 mb-3">Rate this Template</h4>
              <div className="flex items-center space-x-4">
                <StarRating rating={userRating} onRate={handleRate} />
                <span className="text-sm text-gray-600">
                  {userRating > 0 ? `You rated this ${userRating} star${userRating > 1 ? 's' : ''}` : 'Click to rate'}
                </span>
              </div>
            </div>
          </div>

          {/* Sidebar Actions */}
          <div className="w-80 bg-gray-50 border-l border-gray-200 p-6">
            <div className="space-y-4">
              <button
                onClick={onUse}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                <Zap size={16} />
                <span>Use Template</span>
              </button>

              <button
                onClick={() => {
                  // Handle export
                  const exportData = {
                    template,
                    exportedAt: new Date().toISOString(),
                    version: '1.0'
                  };
                  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${template.name.replace(/\s+/g, '_')}_template.json`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                }}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Download size={16} />
                <span>Export Template</span>
              </button>

              {/* Template Stats */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h5 className="font-medium text-gray-900 mb-4">Template Statistics</h5>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Usage Count:</span>
                    <span className="font-medium">{template.usageCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Average Rating:</span>
                    <span className="font-medium">{template.rating.toFixed(1)}/5</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Elements:</span>
                    <span className="font-medium">{template.elements.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Category:</span>
                    <span className="font-medium">{categoryInfo.label}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};