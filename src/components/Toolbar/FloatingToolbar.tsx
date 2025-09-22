import React, { useState } from 'react';
import { 
  MousePointer2, 
  Type, 
  Square, 
  Circle, 
  ArrowRight, 
  Pen,
  Hand,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Home,
  Undo,
  Redo,
  Download,
  Upload,
  Grid3x3,
  Magnet,
  Sparkles,
  Brain,
  Bookmark,
  Plug,
  Play
} from 'lucide-react';
import { ToolButton } from './ToolButton';
import { Tool } from '../../types/canvas';

interface FloatingToolbarProps {
  currentTool: Tool;
  onToolChange: (tool: Tool) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onResetCanvas: () => void;
  zoom: number;
  onUndo?: () => void;
  onRedo?: () => void;
  onImport?: () => void;
  onExportPNG?: () => void;
  onExportSVG?: () => void;
  onExportJSON?: () => void;
  gridEnabled?: boolean;
  snapEnabled?: boolean;
  onToggleGrid?: () => void;
  onToggleSnap?: () => void;
  onOpenTextToChart?: () => void;
  onOpenKnowledge?: () => void;
  onOpenTemplates?: () => void;
  onOpenIntegrations?: () => void;
  onOpenPresentation?: () => void;
}

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({
  currentTool,
  onToolChange,
  onZoomIn,
  onZoomOut,
  onResetView,
  onResetCanvas,
  zoom,
  onUndo,
  onRedo,
  onImport,
  onExportPNG,
  onExportSVG,
  onExportJSON,
  gridEnabled = false,
  snapEnabled = false,
  onToggleGrid,
  onToggleSnap,
  onOpenTextToChart,
  onOpenKnowledge,
  onOpenTemplates,
  onOpenIntegrations,
  onOpenPresentation,
}) => {
  const [showExportDropdown, setShowExportDropdown] = useState(false);

  return (
    <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50">
      <div className="flex items-center gap-1.5 p-3 bg-gray-900/95 backdrop-blur-xl 
                      rounded-2xl border border-white/20 shadow-2xl shadow-black/30
                      ring-1 ring-white/10">
        
        {/* History Controls */}
        {(onUndo || onRedo) && (
          <>
            <ToolButton
              icon={Undo}
              label="Undo"
              onClick={onUndo || (() => {})}
              shortcut="Ctrl+Z"
              disabled={!onUndo}
            />
            
            <ToolButton
              icon={Redo}
              label="Redo"
              onClick={onRedo || (() => {})}
              shortcut="Ctrl+Y"
              disabled={!onRedo}
            />

            <div className="w-px h-8 bg-white/20 mx-2" />
          </>
        )}

        {/* Selection Tools */}
        <ToolButton
          icon={MousePointer2}
          label="Select & Move"
          isActive={currentTool === 'select'}
          onClick={() => onToolChange('select')}
          shortcut="V"
        />
        
        <ToolButton
          icon={Hand}
          label="Pan Canvas"
          isActive={currentTool === 'pan'}
          onClick={() => onToolChange('pan')}
          shortcut="H"
        />

        <div className="w-px h-8 bg-white/20 mx-2" />

        {/* Drawing Tools */}
        <ToolButton
          icon={Type}
          label="Add Text"
          isActive={currentTool === 'text'}
          onClick={() => onToolChange('text')}
          shortcut="T"
        />

        <ToolButton
          icon={Pen}
          label="Free Draw"
          isActive={currentTool === 'sketch'}
          onClick={() => onToolChange('sketch')}
          shortcut="P"
        />

        <div className="w-px h-8 bg-white/20 mx-2" />

        {/* AI Tools */}
        {(onOpenTextToChart || onOpenKnowledge || onOpenTemplates || onOpenIntegrations) && (
          <>
            {onOpenTextToChart && (
              <ToolButton
                icon={Sparkles}
                label="AI Text to Chart"
                onClick={onOpenTextToChart}
                shortcut="AI"
              />
            )}
            
            {onOpenKnowledge && (
              <ToolButton
                icon={Brain}
                label="Knowledge Base"
                onClick={onOpenKnowledge}
                shortcut="K"
              />
            )}

            {onOpenTemplates && (
              <ToolButton
                icon={Bookmark}
                label="Template Gallery"
                onClick={onOpenTemplates}
                shortcut="T"
              />
            )}

            {onOpenIntegrations && (
              <ToolButton
                icon={Plug}
                label="Integrations"
                onClick={onOpenIntegrations}
                shortcut="I"
              />
            )}

            {onOpenPresentation && (
              <ToolButton
                icon={Play}
                label="Presentation Mode"
                onClick={onOpenPresentation}
                shortcut="Ctrl+P"
              />
            )}
            
            <div className="w-px h-8 bg-white/20 mx-2" />
          </>
        )}

        {/* Shape Tools */}
        <ToolButton
          icon={Square}
          label="Rectangle"
          isActive={currentTool === 'rectangle'}
          onClick={() => onToolChange('rectangle')}
          shortcut="R"
        />

        <ToolButton
          icon={Circle}
          label="Circle"
          isActive={currentTool === 'circle'}
          onClick={() => onToolChange('circle')}
          shortcut="C"
        />

        <ToolButton
          icon={ArrowRight}
          label="Connector"
          isActive={currentTool === 'connector'}
          onClick={() => onToolChange('connector')}
          shortcut="L"
        />

        <div className="w-px h-8 bg-white/20 mx-2" />

        {/* View Controls */}
        <ToolButton
          icon={ZoomOut}
          label="Zoom Out"
          onClick={onZoomOut}
          shortcut="-"
        />

        <div className="px-3 py-2 text-sm text-white/70 font-mono min-w-20 text-center bg-white/5 rounded-lg border border-white/10">
          {Math.round(zoom * 100)}%
        </div>

        <ToolButton
          icon={ZoomIn}
          label="Zoom In"
          onClick={onZoomIn}
          shortcut="+"
        />

        <ToolButton
          icon={Home}
          label="Reset View"
          onClick={onResetView}
          shortcut="0"
        />

        <div className="w-px h-8 bg-white/20 mx-2" />

        {/* File Operations */}
        {(onExportPNG || onExportSVG || onExportJSON || onImport) && (
          <>
            {onImport && (
              <ToolButton
                icon={Upload}
                label="Import"
                onClick={onImport}
                shortcut="Ctrl+O"
              />
            )}
            
            {/* Export Dropdown */}
            {(onExportPNG || onExportSVG || onExportJSON) && (
              <div className="relative">
                <ToolButton
                  icon={Download}
                  label="Export"
                  onClick={() => setShowExportDropdown(!showExportDropdown)}
                />
                
                {showExportDropdown && (
                  <div className="absolute top-full mt-2 right-0 bg-gray-900/95 backdrop-blur-lg rounded-lg border border-white/10 shadow-xl py-2 min-w-32 z-50">
                    {onExportPNG && (
                      <button
                        onClick={() => { onExportPNG(); setShowExportDropdown(false); }}
                        className="w-full px-3 py-2 text-left text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                      >
                        Export PNG
                      </button>
                    )}
                    {onExportSVG && (
                      <button
                        onClick={() => { onExportSVG(); setShowExportDropdown(false); }}
                        className="w-full px-3 py-2 text-left text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                      >
                        Export SVG
                      </button>
                    )}
                    {onExportJSON && (
                      <button
                        onClick={() => { onExportJSON(); setShowExportDropdown(false); }}
                        className="w-full px-3 py-2 text-left text-sm text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                      >
                        Export JSON
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="w-px h-8 bg-white/20 mx-2" />
          </>
        )}

        {/* Grid Controls */}
        {(onToggleGrid || onToggleSnap) && (
          <>
            {onToggleGrid && (
              <ToolButton
                icon={Grid3x3}
                label="Toggle Grid"
                onClick={onToggleGrid}
                shortcut="G"
                isActive={gridEnabled}
              />
            )}
            
            {onToggleSnap && (
              <ToolButton
                icon={Magnet}
                label="Toggle Snap"
                onClick={onToggleSnap}
                shortcut="S"
                isActive={snapEnabled}
              />
            )}

            <div className="w-px h-8 bg-white/20 mx-2" />
          </>
        )}

        {/* Danger Zone */}
        <ToolButton
          icon={RotateCcw}
          label="Clear Canvas"
          onClick={onResetCanvas}
          shortcut="Ctrl+N"
        />
      </div>
    </div>
  );
};