import React from 'react';
import { Brain, X } from 'lucide-react';

interface SimpleKnowledgePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SimpleKnowledgePanel: React.FC<SimpleKnowledgePanelProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-white/20 
                      shadow-2xl w-full max-w-2xl h-[60vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Brain className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Knowledge Base</h2>
              <p className="text-white/60 text-sm">Manage notes, links, and insights</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 text-white/70" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-6">
          <div className="text-center py-12">
            <Brain className="w-16 h-16 text-white/20 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">Knowledge Base</h3>
            <p className="text-white/60 mb-6 max-w-md mx-auto">
              Store and organize your notes, links, and insights to enhance your creative process.
              This feature is coming soon!
            </p>
            <div className="space-y-3">
              <button 
                onClick={onClose}
                className="px-6 py-2 bg-purple-500/80 hover:bg-purple-500 
                         text-white rounded-lg font-medium transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};