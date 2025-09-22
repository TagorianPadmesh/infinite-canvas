/**
 * Knowledge Graph View Component - Visualize knowledge graph
 */

import React from 'react';
import { Brain, Maximize2 } from 'lucide-react';
import { KnowledgeLink, Tag } from '../../types/knowledge';
import { CanvasElement } from '../../types/canvas';
import { ConnectedNote } from '../../types/knowledge';

interface KnowledgeGraphViewProps {
  elements: CanvasElement[];
  links: KnowledgeLink[];
  notes: ConnectedNote[];
  tags: Tag[];
}

export const KnowledgeGraphView: React.FC<KnowledgeGraphViewProps> = ({
  elements,
  links,
  notes,
  tags
}) => {
  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700/50">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-white">Knowledge Graph</h3>
          <button className="flex items-center space-x-1 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors">
            <Maximize2 size={14} />
            <span>Fullscreen</span>
          </button>
        </div>
      </div>

      {/* Graph Visualization */}
      <div className="flex-1 flex items-center justify-center bg-gray-900/50">
        <div className="text-center text-gray-400">
          <Brain size={64} className="mx-auto mb-4 opacity-50" />
          <h4 className="text-lg font-medium mb-2">Knowledge Graph Visualization</h4>
          <p className="text-sm mb-4">Interactive graph visualization coming soon</p>
          
          <div className="grid grid-cols-2 gap-4 text-left max-w-xs">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{elements.length}</div>
              <div className="text-xs text-gray-400">Elements</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{links.length}</div>
              <div className="text-xs text-gray-400">Links</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{notes.length}</div>
              <div className="text-xs text-gray-400">Notes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{tags.length}</div>
              <div className="text-xs text-gray-400">Tags</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KnowledgeGraphView;