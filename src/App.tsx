import { useCallback, useState, useMemo } from 'react';
import { InfiniteCanvas } from './components/Canvas/InfiniteCanvas';
import { FloatingToolbar } from './components/Toolbar/FloatingToolbar';
import { StatusBar } from './components/StatusBar/StatusBar';
import { ColorPicker } from './components/Toolbar/ColorPicker';
import { SimpleKnowledgePanel } from './components/Knowledge/SimpleKnowledgePanel';
import { SimpleTemplateGallery } from './components/Templates/SimpleTemplateGallery';
import { SimpleIntegrationsPanel } from './components/Integrations/SimpleIntegrationsPanel';
import { useCanvasState } from './hooks/useCanvasState';
import { clamp } from './utils/canvasUtils';

function App() {
  const canvasHook = useCanvasState();
  const [isKnowledgeOpen, setIsKnowledgeOpen] = useState(false);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isIntegrationsOpen, setIsIntegrationsOpen] = useState(false);
  const [isToolbarVisible, setIsToolbarVisible] = useState(true);

  // Memoized state values to prevent unnecessary re-renders
  const elements = useMemo(() => canvasHook.state?.elements || [], [canvasHook.state?.elements]);
  const selectedTool = canvasHook.state?.currentTool || 'select';
  const selectedElements = useMemo(() => canvasHook.state?.selectedElementIds || [], [canvasHook.state?.selectedElementIds]);
  const viewport = useMemo(() => canvasHook.state?.viewport || { x: 0, y: 0, zoom: 1 }, [canvasHook.state?.viewport]);

  const {
    updateViewport,
    setTool,
    addElement,
    updateElement,
    deleteElement,
    selectElement,
    undo,
    redo,
    canUndo,
    canRedo,
    resetCanvas,
    toggleGrid,
    toggleSnap,
    setCurrentColor
  } = canvasHook;

  const handleExport = useCallback(async (format: 'json' | 'png' | 'svg' | 'pdf') => {
    if (format === 'json') {
      const data = { elements, viewport };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'canvas.json';
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'png') {
      // Find the canvas element and export it as PNG
      const canvas = document.querySelector('canvas');
      if (canvas) {
        const link = document.createElement('a');
        link.download = 'canvas.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
      } else {
        console.error('Canvas not found for PNG export');
      }
    } else {
      console.log(`Export as ${format} not implemented yet`);
    }
  }, [elements, viewport]);

  const zoomIn = useCallback(() => {
    const newZoom = clamp(viewport.zoom * 1.2, 0.1, 5);
    updateViewport({ zoom: newZoom });
  }, [viewport, updateViewport]);

  const zoomOut = useCallback(() => {
    const newZoom = clamp(viewport.zoom / 1.2, 0.1, 5);
    updateViewport({ zoom: newZoom });
  }, [viewport, updateViewport]);

  const resetZoom = useCallback(() => {
    updateViewport({ zoom: 1 });
  }, [updateViewport]);

  return (
    <div className="w-full h-full bg-gray-950 overflow-hidden relative">
      {/* Main Canvas */}
      <InfiniteCanvas
        className="w-full h-full"
        state={canvasHook.state}
        updateViewport={updateViewport}
        addElement={addElement}
        updateElement={updateElement}
        deleteElement={deleteElement}
        selectElement={selectElement}
        selectMultipleElements={canvasHook.selectMultipleElements}
        toggleElementSelection={canvasHook.toggleElementSelection}
        clearSelection={canvasHook.clearSelection}
        setDrawing={canvasHook.setDrawing}
        setDragging={canvasHook.setDragging}
        setEditingText={canvasHook.setEditingText}
        setDragState={canvasHook.setDragState}
        setSelectionBox={canvasHook.setSelectionBox}
      />

      {/* Toolbar toggle button */}
      <button
        onClick={() => setIsToolbarVisible(!isToolbarVisible)}
        className="fixed top-6 left-6 z-50 bg-gray-900/95 backdrop-blur-xl rounded-lg border border-white/20 p-2 hover:bg-gray-800/95 transition-all duration-200"
        title={isToolbarVisible ? 'Hide Toolbar' : 'Show Toolbar'}
      >
        <div className="w-5 h-5 flex flex-col justify-center space-y-1">
          <div className="w-full h-0.5 bg-white/70"></div>
          <div className="w-full h-0.5 bg-white/70"></div>
          <div className="w-full h-0.5 bg-white/70"></div>
        </div>
      </button>

      {/* Color Picker */}
      <div className="fixed top-1/2 right-6 -translate-y-1/2 z-50">
        <ColorPicker
          currentColor={canvasHook.state?.currentColor || '#ffffff'}
          onColorChange={setCurrentColor}
        />
      </div>

      {/* Floating Toolbar */}
      {isToolbarVisible && (
        <FloatingToolbar
          currentTool={selectedTool}
          onToolChange={setTool}
          onUndo={undo}
          onRedo={redo}
          onResetCanvas={resetCanvas}
          onToggleGrid={toggleGrid}
          onToggleSnap={toggleSnap}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onResetView={resetZoom}
          zoom={viewport.zoom}
          onExportPNG={() => handleExport('png')}
          onExportSVG={() => handleExport('svg')}
          onExportJSON={() => handleExport('json')}
          onOpenKnowledge={() => setIsKnowledgeOpen(true)}
          onOpenTemplates={() => setIsTemplatesOpen(true)}
          onOpenIntegrations={() => setIsIntegrationsOpen(true)}
        />
      )}

      {/* Status Bar */}
      <StatusBar
        elementCount={elements.length}
        selectedCount={selectedElements.length}
        viewport={viewport}
        currentTool={selectedTool}
        canUndo={canUndo}
        canRedo={canRedo}
      />

      {/* Modals */}
      <SimpleKnowledgePanel
        isOpen={isKnowledgeOpen}
        onClose={() => setIsKnowledgeOpen(false)}
      />

      <SimpleTemplateGallery
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
      />

      <SimpleIntegrationsPanel
        isOpen={isIntegrationsOpen}
        onClose={() => setIsIntegrationsOpen(false)}
      />
    </div>
  );
}

export default App;