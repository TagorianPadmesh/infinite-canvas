import { useCallback, useState, useMemo } from 'react';
import { InfiniteCanvas } from './components/Canvas/InfiniteCanvas';
import { FloatingToolbar } from './components/Toolbar/FloatingToolbar';
import { StatusBar } from './components/StatusBar/StatusBar';
import { TextToChartModal } from './components/AICopilot/TextToChartModal';
import { SimplePresentationMode } from './components/Presentation/SimplePresentationMode';
import { ColorPicker } from './components/Toolbar/ColorPicker';
import { SimpleKnowledgePanel } from './components/Knowledge/SimpleKnowledgePanel';
import { SimpleTemplateGallery } from './components/Templates/SimpleTemplateGallery';
import { SimpleIntegrationsPanel } from './components/Integrations/SimpleIntegrationsPanel';
import { useCanvasState } from './hooks/useCanvasState';
import { clamp } from './utils/canvasUtils';
import { CanvasElement } from './types/canvas';

function App() {
  const canvasHook = useCanvasState();
  const [isTextToChartOpen, setIsTextToChartOpen] = useState(false);
  const [isPresentationOpen, setIsPresentationOpen] = useState(false);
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
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'canvas.json';
      a.click();
      URL.revokeObjectURL(url);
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

  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target?.result as string);
            if (data.elements && Array.isArray(data.elements)) {
              // Clear current canvas and import new data
              resetCanvas();
              data.elements.forEach((element: CanvasElement) => addElement(element));
              if (data.viewport) {
                updateViewport(data.viewport);
              }
            }
          } catch (error) {
            console.error('Failed to import file:', error);
            alert('Failed to import file. Please make sure it\'s a valid JSON file.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }, [resetCanvas, addElement, updateViewport]);

  return (
    <div className="relative w-full h-screen bg-gray-900 overflow-hidden">
      <InfiniteCanvas
        className=""
        state={canvasHook.state}
        updateViewport={updateViewport}
        addElement={addElement}
        updateElement={updateElement}
        deleteElement={deleteElement}
        selectElement={selectElement}
        selectMultipleElements={(elementIds: string[]) => {
          // Select multiple elements - simplified implementation
          elementIds.forEach(id => selectElement(id, true));
        }}
        toggleElementSelection={(id: string) => {
          selectElement(id, true);
        }}
        clearSelection={() => {
          // Clear selection - simplified implementation
          selectedElements.forEach(id => {
            const element = elements.find(el => el.id === id);
            if (element) {
              updateElement(id, { selected: false });
            }
          });
        }}
        setDrawing={(isDrawing: boolean) => {
          console.log('Set drawing:', isDrawing);
        }}
        setDragging={(isDragging: boolean) => {
          console.log('Set dragging:', isDragging);
        }}
        setEditingText={(elementId?: string) => {
          console.log('Set editing text:', elementId);
        }}
        setDragState={(dragState?: NonNullable<typeof canvasHook.state.dragState>) => {
          console.log('Set drag state:', dragState);
        }}
        setSelectionBox={(selectionBox?: NonNullable<typeof canvasHook.state.selectionBox>) => {
          console.log('Set selection box:', selectionBox);
        }}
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
      <div className="fixed bottom-6 left-6 z-50">
        <ColorPicker
          currentColor={canvasHook.state?.currentColor || '#3b82f6'}
          onColorChange={setCurrentColor}
        />
      </div>

      {/* Floating toolbar - Only show if visible */}
      {isToolbarVisible && (
        <FloatingToolbar
          currentTool={selectedTool}
          onToolChange={setTool}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onResetView={resetZoom}
          onResetCanvas={resetCanvas}
          zoom={viewport.zoom}
          onUndo={undo}
          onRedo={redo}
          onImport={handleImport}
          onExportPNG={() => handleExport('png')}
          onExportSVG={() => handleExport('svg')}
          onExportJSON={() => handleExport('json')}
          gridEnabled={canvasHook.state?.gridEnabled || false}
          snapEnabled={canvasHook.state?.snapEnabled || false}
          onToggleGrid={toggleGrid}
          onToggleSnap={toggleSnap}
          onOpenTextToChart={() => setIsTextToChartOpen(true)}
          onOpenKnowledge={() => setIsKnowledgeOpen(true)}
          onOpenTemplates={() => setIsTemplatesOpen(true)}
          onOpenIntegrations={() => setIsIntegrationsOpen(true)}
          onOpenPresentation={() => setIsPresentationOpen(true)}
        />
      )}

      {/* Status bar */}
      <StatusBar
        viewport={viewport}
        elementCount={elements.length}
        selectedCount={selectedElements.length}
        currentTool={selectedTool}
        canUndo={canUndo}
        canRedo={canRedo}
      />

      {/* Text to Chart Modal - Enhanced with scrolling */}
      {isTextToChartOpen && (
        <TextToChartModal
          onClose={() => setIsTextToChartOpen(false)}
          onCreateChart={(chartElements: CanvasElement[]) => {
            chartElements.forEach(element => addElement(element));
          }}
          viewport={viewport}
        />
      )}

      {/* Simple Knowledge Panel */}
      <SimpleKnowledgePanel
        isOpen={isKnowledgeOpen}
        onClose={() => setIsKnowledgeOpen(false)}
      />

      {/* Simple Template Gallery */}
      <SimpleTemplateGallery
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
      />

      {/* Simple Integrations Panel */}
      <SimpleIntegrationsPanel
        isOpen={isIntegrationsOpen}
        onClose={() => setIsIntegrationsOpen(false)}
      />

      {/* Simple Presentation Mode - Working! */}
      <SimplePresentationMode
        isOpen={isPresentationOpen}
        onClose={() => setIsPresentationOpen(false)}
        elements={elements}
      />
    </div>
  );
}

export default App;