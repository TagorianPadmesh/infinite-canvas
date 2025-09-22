import { useCallback, useState, useMemo } from 'react';
import { InfiniteCanvas } from './components/Canvas/InfiniteCanvas';
import { FloatingToolbar } from './components/Toolbar/FloatingToolbar';
import { StatusBar } from './components/StatusBar/StatusBar';
import { TextToChartModal } from './components/AICopilot/TextToChartModal';
import { SimplePresentationMode } from './components/Presentation/SimplePresentationMode';
import { useCanvasState } from './hooks/useCanvasState';
import { clamp } from './utils/canvasUtils';
import { CanvasElement } from './types/canvas';

function App() {
  const [isTextToChartOpen, setIsTextToChartOpen] = useState(false);
  const [isPresentationOpen, setIsPresentationOpen] = useState(false);
  const [isToolbarVisible, setIsToolbarVisible] = useState(true);

  // Canvas state management
  const canvasHook = useCanvasState();
  
  // Extract properties safely with useMemo to prevent dependency issues
  const elements = useMemo(() => canvasHook.state?.elements || [], [canvasHook.state?.elements]);
  const selectedTool = canvasHook.state?.currentTool || 'select';
  const selectedElements = canvasHook.state?.selectedElementIds || [];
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
    resetCanvas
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

  // Mock functions for other toolbar actions
  const mockFunction = useCallback(() => {
    console.log('Feature not implemented');
  }, []);

  return (
    <div className="relative w-full h-screen bg-gray-50 overflow-hidden">
      <InfiniteCanvas
        className=""
        state={canvasHook.state || {
          viewport: { x: 0, y: 0, zoom: 1 },
          elements: [],
          selectedElementIds: [],
          currentTool: 'select',
          isDrawing: false,
          isDragging: false,
          editingTextId: undefined,
          dragState: undefined,
          gridEnabled: true,
          gridSize: 20,
          snapEnabled: true,
        }}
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
          canvasHook.state.selectedElementIds.forEach(id => {
            const element = elements.find(el => el.id === id);
            if (element) {
              updateElement(id, { selected: false });
            }
          });
        }}
        setDrawing={(isDrawing: boolean) => {
          // Set drawing state - update canvas state
          console.log('Set drawing:', isDrawing);
        }}
        setDragging={(isDragging: boolean) => {
          // Set dragging state - update canvas state
          console.log('Set dragging:', isDragging);
        }}
        setEditingText={(elementId?: string) => {
          // Set editing text - update canvas state
          console.log('Set editing text:', elementId);
        }}
        setDragState={(dragState?: NonNullable<typeof canvasHook.state.dragState>) => {
          // Set drag state - update canvas state
          console.log('Set drag state:', dragState);
        }}
        setSelectionBox={(selectionBox?: NonNullable<typeof canvasHook.state.selectionBox>) => {
          // Set selection box - update canvas state
          console.log('Set selection box:', selectionBox);
        }}
      />

      {/* Toolbar toggle button */}
      <button
        onClick={() => setIsToolbarVisible(!isToolbarVisible)}
        className="fixed top-4 left-4 z-50 bg-white rounded-lg shadow-lg p-2 hover:bg-gray-50 transition-colors"
        title={isToolbarVisible ? 'Hide Toolbar' : 'Show Toolbar'}
      >
        <div className="w-5 h-5 flex flex-col justify-center space-y-1">
          <div className="w-full h-0.5 bg-gray-600"></div>
          <div className="w-full h-0.5 bg-gray-600"></div>
          <div className="w-full h-0.5 bg-gray-600"></div>
        </div>
      </button>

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
          onImport={mockFunction}
          onExportPNG={() => handleExport('png')}
          onExportSVG={() => handleExport('svg')}
          onExportJSON={() => handleExport('json')}
          gridEnabled={false}
          snapEnabled={false}
          onToggleGrid={mockFunction}
          onToggleSnap={mockFunction}
          onOpenTextToChart={() => setIsTextToChartOpen(true)}
          onOpenKnowledge={mockFunction}
          onOpenTemplates={mockFunction}
          onOpenIntegrations={mockFunction}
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