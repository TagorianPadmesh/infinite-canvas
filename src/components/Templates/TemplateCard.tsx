/**
 * Template Card Component
 * Displays a single template in the gallery
 */

import React from 'react';
import { Star, Download, Trash2, Eye, User, Calendar, TrendingUp } from 'lucide-react';
import { Template, TEMPLATE_CATEGORIES } from '../../types/templates';
import { User as UserType } from '../../types/collaboration';

interface TemplateCardProps {
  template: Template;
  currentUser: UserType;
  viewMode: 'grid' | 'list';
  onUse: () => void;
  onDelete: () => void;
  onRate: (rating: number) => void;
  onPreview: () => void;
  onExport: () => void;
}

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  currentUser,
  viewMode,
  onUse,
  onDelete,
  onRate,
  onPreview,
  onExport
}) => {
  const categoryInfo = TEMPLATE_CATEGORIES[template.category];
  const canDelete = template.createdBy === currentUser.id && !template.isBuiltIn;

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
            size={14}
            className={star <= rating ? 'text-yellow-500 fill-current' : 'text-gray-300'}
          />
        </button>
      ))}
    </div>
  );

  if (viewMode === 'list') {
    return (
      <div className="template-card-list flex items-center p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
        {/* Thumbnail */}
        <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center mr-4">
          <span className="text-2xl">{categoryInfo.icon}</span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-lg font-medium text-gray-900 truncate">{template.name}</h3>
            <div className="flex items-center space-x-2 ml-4">
              <StarRating rating={template.rating} readonly />
              <span className="text-sm text-gray-500">({template.usageCount})</span>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-2 line-clamp-2">{template.description}</p>
          <div className="flex items-center space-x-4 text-xs text-gray-500">
            <span className={`px-2 py-1 rounded-full text-white`} style={{ backgroundColor: categoryInfo.color }}>
              {categoryInfo.label}
            </span>
            <span className="capitalize">{template.difficulty}</span>
            <div className="flex items-center space-x-1">
              <User size={12} />
              <span>{template.isBuiltIn ? 'Built-in' : 'Community'}</span>
            </div>
            <div className="flex items-center space-x-1">
              <TrendingUp size={12} />
              <span>{template.usageCount} uses</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2 ml-4">
          <button
            onClick={onPreview}
            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Preview template"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={onExport}
            className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
            title="Export template"
          >
            <Download size={16} />
          </button>
          {canDelete && (
            <button
              onClick={onDelete}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete template"
            >
              <Trash2 size={16} />
            </button>
          )}
          <button
            onClick={onUse}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            Use Template
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="template-card-grid bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow group">
      {/* Thumbnail */}
      <div className="relative h-32 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
        <span className="text-4xl">{categoryInfo.icon}</span>
        
        {/* Overlay Actions */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100">
          <button
            onClick={onPreview}
            className="p-2 bg-white text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            title="Preview template"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={onExport}
            className="p-2 bg-white text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            title="Export template"
          >
            <Download size={16} />
          </button>
          {canDelete && (
            <button
              onClick={onDelete}
              className="p-2 bg-white text-red-600 rounded-lg hover:bg-red-50 transition-colors"
              title="Delete template"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>

        {/* Built-in Badge */}
        {template.isBuiltIn && (
          <div className="absolute top-2 left-2 px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
            Built-in
          </div>
        )}

        {/* Difficulty Badge */}
        <div className={`absolute top-2 right-2 px-2 py-1 text-xs rounded-full text-white ${
          template.difficulty === 'beginner' ? 'bg-green-500' :
          template.difficulty === 'intermediate' ? 'bg-yellow-500' : 'bg-red-500'
        }`}>
          {template.difficulty}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-medium text-gray-900 truncate">{template.name}</h3>
          <div className="flex items-center space-x-1">
            <StarRating rating={template.rating} onRate={onRate} />
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{template.description}</p>

        {/* Category and Stats */}
        <div className="flex items-center justify-between mb-3">
          <span 
            className="px-2 py-1 text-xs rounded-full text-white"
            style={{ backgroundColor: categoryInfo.color }}
          >
            {categoryInfo.label}
          </span>
          <div className="text-xs text-gray-500">
            {template.usageCount} uses
          </div>
        </div>

        {/* Tags */}
        {template.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {template.tags.slice(0, 3).map((tag, index) => (
              <span key={index} className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                {tag}
              </span>
            ))}
            {template.tags.length > 3 && (
              <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                +{template.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <div className="flex items-center space-x-1">
            <User size={12} />
            <span>{template.isBuiltIn ? 'Built-in' : 'Community'}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Calendar size={12} />
            <span>{new Date(template.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Use Button */}
        <button
          onClick={onUse}
          className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          Use Template
        </button>
      </div>
    </div>
  );
};