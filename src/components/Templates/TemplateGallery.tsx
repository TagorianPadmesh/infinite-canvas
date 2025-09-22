/**
 * Template Gallery Component
 * Displays a collection of available templates with filtering and search
 */

import React, { useState } from 'react';
import { Search, Filter, Grid, List, Star, Upload, Plus, Sparkles } from 'lucide-react';
import { Template, TemplateCategory, TemplateFilter, TEMPLATE_CATEGORIES } from '../../types/templates';
import { User } from '../../types/collaboration';
import { TemplateCard } from './TemplateCard';
import { TemplatePreview } from './TemplatePreview';
import { CreateTemplateModal } from './CreateTemplateModal';

interface TemplateGalleryProps {
  templates: Template[];
  filteredTemplates: Template[];
  popularTemplates: Template[];
  recentTemplates: Template[];
  recommendedTemplates: Template[];
  isLoading: boolean;
  currentUser: User;
  stats: {
    totalTemplates: number;
    totalUsage: number;
    averageRating: number;
    topCategories: { category: TemplateCategory; count: number }[];
  };
  
  // Actions
  onUseTemplate: (templateId: string) => void;
  onCreateTemplate: () => void;
  onDeleteTemplate: (templateId: string) => void;
  onRateTemplate: (templateId: string, rating: number) => void;
  onApplyFilter: (filter: TemplateFilter) => void;
  onClearFilter: () => void;
  onSearchTemplates: (query: string) => void;
  onExportTemplate: (template: Template) => void;
  onImportTemplate: (file: File) => void;
}

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  templates,
  filteredTemplates,
  popularTemplates,
  recentTemplates,
  recommendedTemplates,
  isLoading,
  currentUser,
  stats,
  onUseTemplate,
  onCreateTemplate,
  onDeleteTemplate,
  onRateTemplate,
  onApplyFilter,
  onClearFilter,
  onSearchTemplates,
  onExportTemplate,
  onImportTemplate
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'popular' | 'recent' | 'recommended'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentFilter, setCurrentFilter] = useState<TemplateFilter>({});

  // Get templates for current tab
  const getCurrentTemplates = () => {
    switch (activeTab) {
      case 'popular':
        return popularTemplates;
      case 'recent':
        return recentTemplates;
      case 'recommended':
        return recommendedTemplates;
      default:
        return filteredTemplates;
    }
  };

  // Handle search
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearchTemplates(query);
  };

  // Handle filter changes
  const handleFilterChange = (filter: Partial<TemplateFilter>) => {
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

  // Handle file import
  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportTemplate(file);
    }
    event.target.value = '';
  };

  const displayTemplates = getCurrentTemplates();

  return (
    <div className="template-gallery bg-white rounded-lg shadow-lg overflow-hidden max-h-[80vh] flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Template Gallery</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {viewMode === 'grid' ? <List size={20} /> : <Grid size={20} />}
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
            <input
              type="file"
              accept=".json"
              onChange={handleFileImport}
              className="hidden"
              id="import-template"
            />
            <label
              htmlFor="import-template"
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <Upload size={20} />
            </label>
            <button
              onClick={onCreateTemplate}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={16} />
              <span>Create Template</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {[
            { key: 'all', label: 'All Templates', count: templates.length },
            { key: 'popular', label: 'Popular', count: popularTemplates.length },
            { key: 'recent', label: 'Recent', count: recentTemplates.length },
            { key: 'recommended', label: 'For You', count: recommendedTemplates.length, icon: Sparkles }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as 'all' | 'popular' | 'recent' | 'recommended')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.icon && <tab.icon size={16} />}
              <span>{tab.label}</span>
              <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
          <div className="flex items-center space-x-6">
            <span>{stats.totalTemplates} templates</span>
            <span>{stats.totalUsage} total uses</span>
            <div className="flex items-center space-x-1">
              <Star size={14} className="text-yellow-500 fill-current" />
              <span>{stats.averageRating.toFixed(1)} avg rating</span>
            </div>
          </div>
          {(searchQuery || Object.keys(currentFilter).length > 0) && (
            <button
              onClick={handleClearFilters}
              className="text-blue-600 hover:text-blue-700"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="p-6 border-b border-gray-200 bg-gray-50 flex-shrink-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={currentFilter.categories?.[0] || ''}
                onChange={(e) => handleFilterChange({ categories: e.target.value ? [e.target.value as TemplateCategory] : undefined })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                {Object.entries(TEMPLATE_CATEGORIES).map(([key, category]) => (
                  <option key={key} value={key}>{category.label}</option>
                ))}
              </select>
            </div>

            {/* Difficulty Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
              <select
                value={currentFilter.difficulty?.[0] || ''}
                onChange={(e) => handleFilterChange({ difficulty: e.target.value ? [e.target.value as 'beginner' | 'intermediate' | 'advanced'] : undefined })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            {/* Rating Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Rating</label>
              <select
                value={currentFilter.minRating || ''}
                onChange={(e) => handleFilterChange({ minRating: e.target.value ? parseInt(e.target.value) : undefined })}
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Any Rating</option>
                <option value="4">4+ Stars</option>
                <option value="3">3+ Stars</option>
                <option value="2">2+ Stars</option>
                <option value="1">1+ Stars</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Templates Grid/List */}
      <div className="p-6 flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : displayTemplates.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Grid size={48} className="mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
            <p className="text-gray-600 mb-4">
              {searchQuery || Object.keys(currentFilter).length > 0
                ? 'Try adjusting your search or filters'
                : 'Be the first to create a template!'}
            </p>
            <button
              onClick={onCreateTemplate}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={16} />
              <span>Create Template</span>
            </button>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'space-y-4'}>
            {displayTemplates.map(template => (
              <TemplateCard
                key={template.id}
                template={template}
                currentUser={currentUser}
                viewMode={viewMode}
                onUse={() => onUseTemplate(template.id)}
                onDelete={() => onDeleteTemplate(template.id)}
                onRate={(rating: number) => onRateTemplate(template.id, rating)}
                onPreview={() => setSelectedTemplate(template)}
                onExport={() => onExportTemplate(template)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Template Preview Modal */}
      {selectedTemplate && (
        <TemplatePreview
          template={selectedTemplate}
          onClose={() => setSelectedTemplate(null)}
          onUse={() => {
            onUseTemplate(selectedTemplate.id);
            setSelectedTemplate(null);
          }}
          onRate={(rating: number) => onRateTemplate(selectedTemplate.id, rating)}
        />
      )}

      {/* Create Template Modal */}
      {showCreateModal && (
        <CreateTemplateModal
          onClose={() => setShowCreateModal(false)}
          onCreate={onCreateTemplate}
        />
      )}
    </div>
  );
};