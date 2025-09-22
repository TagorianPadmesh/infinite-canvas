import React from 'react';
import { Bookmark, X } from 'lucide-react';

interface SimpleTemplateGalleryProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SimpleTemplateGallery: React.FC<SimpleTemplateGalleryProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-white/20 
                      shadow-2xl w-full max-w-3xl h-[70vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Bookmark className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Template Gallery</h2>
              <p className="text-white/60 text-sm">Choose from pre-built templates</p>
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
            <Bookmark className="w-16 h-16 text-white/20 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">Template Gallery</h3>
            <p className="text-white/60 mb-6 max-w-md mx-auto">
              Access pre-built templates for diagrams, flowcharts, wireframes, and more.
              This feature is coming soon!
            </p>
            <button 
              onClick={onClose}
              className="px-6 py-2 bg-blue-500/80 hover:bg-blue-500 
                       text-white rounded-lg font-medium transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};