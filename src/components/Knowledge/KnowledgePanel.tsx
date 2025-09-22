/**
 * Knowledge Panel Component - Main panel for managing knowledge features
 */

import React, { useState } from 'react';
import { 
  Brain, 
  Tag, 
  FileText, 
  Link2, 
  Search, 
  Plus, 
  X, 
  Settings,
  Download,
  Lightbulb
} from 'lucide-react';
import { KnowledgeLink, ConnectedNote, Tag as TagType, KnowledgeInsight } from '../../types/knowledge';
import { CanvasElement } from '../../types/canvas';
import { User } from '../../types/collaboration';
import { TagManager } from './TagManager';
import { NotesManager } from './NotesManager';
import { LinksManager } from './LinksManager';
import { KnowledgeGraphView } from './KnowledgeGraphView';
import { KnowledgeSearch } from './KnowledgeSearch';
import { InsightsPanel } from './InsightsPanel';

interface KnowledgePanelProps {
  isOpen: boolean;
  onClose: () => void;
  
  // Data
  links: KnowledgeLink[];
  notes: ConnectedNote[];
  tags: TagType[];
  insights: KnowledgeInsight[];
  elements: CanvasElement[];
  currentUser: User;
  selectedElementId?: string;
  
  // Actions
  onCreateLink: (sourceId: string, targetId: string, type: KnowledgeLink['type'], label?: string) => void;
  onDeleteLink: (linkId: string) => void;
  onCreateNote: (elementId: string, title: string, content: string, tags?: string[]) => void;
  onUpdateNote: (noteId: string, updates: Partial<ConnectedNote>) => void;
  onDeleteNote: (noteId: string) => void;
  onCreateTag: (name: string, color: string, description?: string, category?: string) => void;
  onUpdateTag: (tagId: string, updates: Partial<TagType>) => void;
  onDeleteTag: (tagId: string) => void;
  onTagElement: (elementId: string, tagIds: string[]) => void;
  onUntagElement: (elementId: string, tagIds: string[]) => void;
  onSearch: (query: string) => void;
  onExport: (format: 'json' | 'csv') => void;
  onInitializeDemoData: () => void;
}

type ActiveTab = 'tags' | 'notes' | 'links' | 'graph' | 'search' | 'insights';

export const KnowledgePanel: React.FC<KnowledgePanelProps> = ({
  isOpen,
  onClose,
  links,
  notes,
  tags,
  insights,
  elements,
  currentUser,
  selectedElementId,
  onCreateLink,
  onDeleteLink,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onCreateTag,
  onUpdateTag,
  onDeleteTag,
  onTagElement,
  onUntagElement,
  onSearch,
  onExport,
  onInitializeDemoData
}) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('tags');
  const [showSettings, setShowSettings] = useState(false);

  if (!isOpen) return null;

  const tabItems = [
    { id: 'tags' as ActiveTab, label: 'Tags', icon: Tag, count: tags.length },
    { id: 'notes' as ActiveTab, label: 'Notes', icon: FileText, count: notes.length },
    { id: 'links' as ActiveTab, label: 'Links', icon: Link2, count: links.length },
    { id: 'graph' as ActiveTab, label: 'Graph', icon: Brain, count: elements.length },
    { id: 'search' as ActiveTab, label: 'Search', icon: Search },
    { id: 'insights' as ActiveTab, label: 'Insights', icon: Lightbulb, count: insights.length }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'tags':
        return (
          <TagManager
            tags={tags}
            elements={elements}
            selectedElementId={selectedElementId}
            onCreateTag={onCreateTag}
            onUpdateTag={onUpdateTag}
            onDeleteTag={onDeleteTag}
            onTagElement={onTagElement}
            onUntagElement={onUntagElement}
          />
        );
      case 'notes':
        return (
          <NotesManager
            notes={notes}
            elements={elements}
            tags={tags}
            currentUser={currentUser}
            selectedElementId={selectedElementId}
            onCreateNote={onCreateNote}
            onUpdateNote={onUpdateNote}
            onDeleteNote={onDeleteNote}
          />
        );
      case 'links':
        return (
          <LinksManager
            links={links}
            elements={elements}
            selectedElementId={selectedElementId}
            onCreateLink={onCreateLink}
            onDeleteLink={onDeleteLink}
          />
        );
      case 'graph':
        return (
          <KnowledgeGraphView
            elements={elements}
            links={links}
            notes={notes}
            tags={tags}
          />
        );
      case 'search':
        return (
          <KnowledgeSearch
            onSearch={onSearch}
            elements={elements}
            notes={notes}
            tags={tags}
          />
        );
      case 'insights':
        return (
          <InsightsPanel
            insights={insights}
            elements={elements}
            links={links}
            notes={notes}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-gray-900/95 backdrop-blur-lg border-l border-gray-700/50 shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700/50">
        <div className="flex items-center space-x-2">
          <Brain className="w-5 h-5 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Knowledge Base</h2>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
            title="Settings"
          >
            <Settings size={16} />
          </button>
          
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Settings Dropdown */}
      {showSettings && (
        <div className="absolute top-16 right-4 bg-gray-800 border border-gray-600 rounded-lg shadow-lg z-10 min-w-48">
          <div className="p-2">
            <button
              onClick={() => {
                onExport('json');
                setShowSettings(false);
              }}
              className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 rounded-md"
            >
              <Download size={14} />
              <span>Export JSON</span>
            </button>
            
            <button
              onClick={() => {
                onExport('csv');
                setShowSettings(false);
              }}
              className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 rounded-md"
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>
            
            <div className="border-t border-gray-600 my-2" />
            
            <button
              onClick={() => {
                onInitializeDemoData();
                setShowSettings(false);
              }}
              className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 rounded-md"
            >
              <Plus size={14} />
              <span>Load Demo Data</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex overflow-x-auto border-b border-gray-700/50">
        {tabItems.map(({ id, label, icon: Icon, count }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === id
                ? 'text-purple-400 border-purple-400 bg-purple-500/10'
                : 'text-gray-400 border-transparent hover:text-gray-300 hover:border-gray-600'
            }`}
          >
            <Icon size={16} />
            <span>{label}</span>
            {typeof count === 'number' && count > 0 && (
              <span className="ml-1 px-2 py-0.5 text-xs bg-gray-700 text-gray-300 rounded-full">
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {renderTabContent()}
      </div>

      {/* Footer Stats */}
      <div className="p-4 border-t border-gray-700/50 bg-gray-800/50">
        <div className="grid grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-lg font-semibold text-white">{tags.length}</div>
            <div className="text-xs text-gray-400">Tags</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-white">{notes.length}</div>
            <div className="text-xs text-gray-400">Notes</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-white">{links.length}</div>
            <div className="text-xs text-gray-400">Links</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-white">{insights.length}</div>
            <div className="text-xs text-gray-400">Insights</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KnowledgePanel;