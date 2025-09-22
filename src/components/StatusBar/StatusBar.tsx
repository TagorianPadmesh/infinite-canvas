import React from 'react';
import { ViewportState } from '../../types/canvas';

interface StatusBarProps {
  viewport: ViewportState;
  elementCount: number;
  selectedCount?: number;
  currentTool?: string;
  canUndo?: boolean;
  canRedo?: boolean;
}

export const StatusBar: React.FC<StatusBarProps> = ({ 
  viewport, 
  elementCount, 
  selectedCount = 0,
  currentTool = 'select',
  canUndo = false,
  canRedo = false
}) => {
  return (
    <div className="fixed bottom-4 left-4 right-4 z-30">
      <div className="flex items-center justify-between p-3 bg-gray-900/80 backdrop-blur-lg 
                      rounded-xl border border-white/10 shadow-lg">
        
        {/* Left side - Canvas info */}
        <div className="flex items-center gap-4 text-sm text-white/70">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span>Canvas: {elementCount} elements</span>
          </div>
          
          {selectedCount > 0 && (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              <span>{selectedCount} selected</span>
            </div>
          )}
          
          <div className="w-px h-4 bg-white/20"></div>
          
          <span>Tool: {currentTool.charAt(0).toUpperCase() + currentTool.slice(1)}</span>
        </div>

        {/* Center - Coordinates and zoom */}
        <div className="flex items-center gap-6 text-sm text-white/70">
          <span>
            Position: ({Math.round(viewport.x)}, {Math.round(viewport.y)})
          </span>
          <span>
            Zoom: {Math.round(viewport.zoom * 100)}%
          </span>
        </div>

        {/* Right side - History status */}
        <div className="flex items-center gap-4 text-sm text-white/70">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${canUndo ? 'bg-yellow-400' : 'bg-gray-600'}`}></div>
            <span>Undo</span>
          </div>
          
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${canRedo ? 'bg-yellow-400' : 'bg-gray-600'}`}></div>
            <span>Redo</span>
          </div>
        </div>
      </div>
    </div>
  );
};