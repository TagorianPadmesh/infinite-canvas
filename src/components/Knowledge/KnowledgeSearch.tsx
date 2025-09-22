/**
 * Knowledge Search Component - Search through knowledge base
 */

import React, { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';
import { ConnectedNote, Tag } from '../../types/knowledge';
import { CanvasElement } from '../../types/canvas';

interface KnowledgeSearchProps {
  onSearch: (query: string) => void;
  elements: CanvasElement[];
  notes: ConnectedNote[];
  tags: Tag[];
}

export const KnowledgeSearch: React.FC<KnowledgeSearchProps> = ({
  onSearch,
  elements,
  notes,
  tags
}) => {
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    types: [] as string[],
    tags: [] as string[],
    dateRange: { start: '', end: '' }
  });

  const handleSearch = () => {
    onSearch(query);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700/50">
        <h3 className="text-lg font-medium text-white mb-3">Search Knowledge</h3>
        
        {/* Search Input */}
        <div className="flex space-x-2">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Search notes, tags, and connections..."
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Search
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Filter size={16} />
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="p-4 border-b border-gray-700/50 bg-gray-800/30">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Content Types
              </label>
              <div className="flex flex-wrap gap-2">
                {['Notes', 'Tags', 'Links'].map(type => (
                  <label key={type} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={filters.types.includes(type)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFilters({
                            ...filters,
                            types: [...filters.types, type]
                          });
                        } else {
                          setFilters({
                            ...filters,
                            types: filters.types.filter(t => t !== type)
                          });
                        }
                      }}
                      className="rounded border-gray-600 text-blue-500 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-300">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Tags
              </label>
              <div className="flex flex-wrap gap-1">
                {tags.slice(0, 6).map(tag => (
                  <button
                    key={tag.id}
                    onClick={() => {
                      if (filters.tags.includes(tag.id)) {
                        setFilters({
                          ...filters,
                          tags: filters.tags.filter(t => t !== tag.id)
                        });
                      } else {
                        setFilters({
                          ...filters,
                          tags: [...filters.tags, tag.id]
                        });
                      }
                    }}
                    className={`px-2 py-1 text-xs rounded-lg border transition-colors ${
                      filters.tags.includes(tag.id)
                        ? 'bg-opacity-20 border-opacity-50 text-white'
                        : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                    }`}
                    style={filters.tags.includes(tag.id) ? {
                      backgroundColor: tag.color + '33',
                      borderColor: tag.color + '80',
                      color: tag.color
                    } : {}}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setFilters({ types: [], tags: [], dateRange: { start: '', end: '' } })}
                className="flex items-center space-x-1 px-3 py-1 text-sm text-gray-400 hover:text-white transition-colors"
              >
                <X size={14} />
                <span>Clear Filters</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search Results */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <div className="text-center text-gray-400 py-8">
            <Search size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">Search Your Knowledge</p>
            <p className="text-sm">Enter a search term to find notes, tags, and connections</p>
            
            <div className="mt-6 grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-xl font-semibold text-white">{notes.length}</div>
                <div className="text-xs text-gray-400">Searchable Notes</div>
              </div>
              <div>
                <div className="text-xl font-semibold text-white">{tags.length}</div>
                <div className="text-xs text-gray-400">Available Tags</div>
              </div>
              <div>
                <div className="text-xl font-semibold text-white">{elements.length}</div>
                <div className="text-xs text-gray-400">Connected Elements</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KnowledgeSearch;