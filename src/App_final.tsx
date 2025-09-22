import React, { useCallback, useState } from 'react';
import { InfiniteCanvas } from './components/Canvas/InfiniteCanvas';
import { FloatingToolbar } from './components/Toolbar/FloatingToolbar';
import { PropertiesPanel } from './components/Toolbar/PropertiesPanel';
import { StatusBar } from './components/StatusBar/StatusBar';
import { AICopilot } from './components/AICopilot/AICopilot';
import { TextToChartModal } from './components/AICopilot/TextToChartModal';
import { KnowledgePanel } from './components/Knowledge/KnowledgePanel';
import { TemplateGallery } from './components/Templates/TemplateGallery';
import { IntegrationsPanel } from './components/Integrations/IntegrationsPanel';
import { SimplePresentationMode } from './components/Presentation/SimplePresentationMode';
import { useCanvasState } from './hooks/useCanvasState';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { clamp } from './utils/canvasUtils';
import { CanvasElement } from './types/canvas';

function App() {
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isTextToChartOpen, setIsTextToChartOpen] = useState(false);
  const [isKnowledgeOpen, setIsKnowledgeOpen] = useState(false);
  const [isTemplateGalleryOpen, setIsTemplateGalleryOpen] = useState(false);
  const [isIntegrationsOpen, setIsIntegrationsOpen] = useState(false);
  const [isPresentationOpen, setIsPresentationOpen] = useState(false);
  const [isToolbarVisible, setIsToolbarVisible] = useState(true);

  // Canvas state management
  const canvasState = useCanvasState();
  
  // Extract state properties
  const elements = canvasState.state.elements;
  const selectedTool = canvasState.state.currentTool;
  const selectedElements = canvasState.state.selectedElementIds;
  const viewport = canvasState.state.viewport;
  const isSelectMode = selectedTool === 'select';

  // Extract action functions that exist
  const {
    updateViewport,
    setTool,
    addElement,
    updateElement,
    deleteElement,
    selectElement,
    clearSelection,
    undo,
    redo,
    canUndo,
    canRedo,
    resetCanvas
  } = canvasState;

  // Create missing functions with working implementations
  const deleteSelectedElements = useCallback(() => {
    selectedElements.forEach(id => deleteElement(id));
  }, [selectedElements, deleteElement]);

  const duplicateSelectedElements = useCallback(() => {
    const elementsToClone = elements.filter(el => selectedElements.includes(el.id));
    elementsToClone.forEach(element => {
      const newElement: CanvasElement = {
        ...element,
        id: `${element.id}-copy-${Date.now()}`,
        position: {
          x: element.position.x + 20,
          y: element.position.y + 20
        }
      };
      addElement(newElement);
    });
  }, [elements, selectedElements, addElement]);

  // Simple implementations for other missing functions
  const bringToFront = useCallback(() => {
    console.log('Bring to front:', selectedElements);
  }, [selectedElements]);

  const sendToBack = useCallback(() => {
    console.log('Send to back:', selectedElements);
  }, [selectedElements]);

  const groupSelectedElements = useCallback(() => {
    console.log('Group elements:', selectedElements);
  }, [selectedElements]);

  const ungroupSelectedElements = useCallback(() => {
    console.log('Ungroup elements:', selectedElements);
  }, [selectedElements]);

  const setElementStyle = useCallback((elementId: string, style: any) => {
    const element = elements.find(el => el.id === elementId);
    if (element) {
      updateElement(elementId, { ...element, style });
    }
  }, [elements, updateElement]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onUndo: undo,
    onRedo: redo,
    onDelete: deleteSelectedElements,
    onSelectAll: () => elements.forEach(el => selectElement(el.id, true)),
    onEscape: () => {
      clearSelection();
      setIsCopilotOpen(false);
      setIsTextToChartOpen(false);
      setIsKnowledgeOpen(false);
      setIsTemplateGalleryOpen(false);
      setIsIntegrationsOpen(false);
      setIsPresentationOpen(false);
    }
  });

  const toggleSelectMode = useCallback(() => {
    setTool(selectedTool === 'select' ? 'pan' : 'select');
  }, [selectedTool, setTool]);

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

  const handleImport = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.elements && Array.isArray(data.elements)) {
          resetCanvas();
          data.elements.forEach((element: CanvasElement) => {
            addElement(element);
          });
          
          if (data.viewport) {
            updateViewport(data.viewport);
          }
        }
      } catch (error) {
        console.error('Import failed:', error);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }, [addElement, resetCanvas, updateViewport]);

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

  const fitToView = useCallback(() => {
    if (elements.length === 0) return;

    const bounds = elements.reduce((acc, element) => {
      const left = element.position.x;
      const top = element.position.y;
      const right = element.position.x + ((element.data as any).width || 100);
      const bottom = element.position.y + ((element.data as any).height || 100);

      return {
        left: Math.min(acc.left, left),
        top: Math.min(acc.top, top),
        right: Math.max(acc.right, right),
        bottom: Math.max(acc.bottom, bottom)
      };
    }, { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity });

    const width = bounds.right - bounds.left;
    const height = bounds.bottom - bounds.top;
    const centerX = bounds.left + width / 2;
    const centerY = bounds.top + height / 2;

    const containerWidth = window.innerWidth - 300;
    const containerHeight = window.innerHeight - 100;
    const scaleX = containerWidth / width;
    const scaleY = containerHeight / height;
    const scale = Math.min(scaleX, scaleY, 1) * 0.8;

    updateViewport({
      x: -centerX * scale + containerWidth / 2,
      y: -centerY * scale + containerHeight / 2,
      zoom: scale
    });
  }, [elements, updateViewport]);

  // Mock knowledge hook for now
  const knowledge = {
    searchResults: [],
    tags: [],
    notes: [],
    links: [],
    searchKnowledge: () => {},
    addTag: () => {},
    removeTag: () => {},
    addNote: () => {},
    updateNote: () => {},
    deleteNote: () => {},
    addLink: () => {},
    removeLink: () => {},
    generateInsights: () => {}
  };

  // Mock templates hook
  const templates = {
    templates: [],
    favoriteTemplates: [],
    createTemplate: () => {},
    deleteTemplate: () => {},
    toggleFavorite: () => {},
    applyTemplate: () => {},
    exportTemplate: () => {},
    importTemplate: () => {}
  };

  // Mock integrations hook
  const integrations = {
    connections: [],
    availableIntegrations: [],
    connect: () => {},
    disconnect: () => {},
    sync: () => {},
    getConnectionStatus: () => 'disconnected' as const
  };

  return (
    <div className="relative w-full h-screen bg-gray-50 overflow-hidden">
      <InfiniteCanvas
        elements={elements}
        selectedTool={selectedTool}
        selectedElements={selectedElements}
        viewport={viewport}
        isSelectMode={isSelectMode}
        onCreate={(element) => addElement(element)}
        onUpdate={updateElement}
        onSelect={selectElement}
        onViewportChange={updateViewport}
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

      {/* Floating toolbar */}
      {isToolbarVisible && (
        <FloatingToolbar
          selectedTool={selectedTool}
          onToolSelect={setTool}
          onSelectMode={toggleSelectMode}
          isSelectMode={isSelectMode}
          selectedElements={selectedElements}
          onDeleteSelected={deleteSelectedElements}
          onDuplicateSelected={duplicateSelectedElements}
          onGroupSelected={groupSelectedElements}
          onUngroupSelected={ungroupSelectedElements}
          onBringToFront={bringToFront}
          onSendToBack={sendToBack}
          onUndo={undo}
          onRedo={redo}
          canUndo={canUndo}
          canRedo={canRedo}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onResetZoom={resetZoom}
          onFitToView={fitToView}
          onExport={handleExport}
          onImport={handleImport}
          onClearAll={resetCanvas}
          onOpenCopilot={() => setIsCopilotOpen(true)}
          onOpenTextToChart={() => setIsTextToChartOpen(true)}
          onOpenComments={() => {}} // Comments removed
          onOpenKnowledge={() => setIsKnowledgeOpen(true)}
          onOpenTemplates={() => setIsTemplateGalleryOpen(true)}
          onOpenIntegrations={() => setIsIntegrationsOpen(true)}
          onOpenPresentation={() => setIsPresentationOpen(true)}
        />
      )}

      {/* Properties panel */}
      {selectedElements.length > 0 && (
        <PropertiesPanel
          selectedElements={selectedElements.map(id => elements.find(el => el.id === id)!).filter(Boolean)}
          onUpdateElement={updateElement}
          onUpdateStyle={setElementStyle}
        />
      )}

      {/* Status bar */}
      <StatusBar
        zoom={viewport.zoom}
        selectedCount={selectedElements.length}
        totalElements={elements.length}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
      />

      {/* AI Copilot */}
      {isCopilotOpen && (
        <AICopilot
          onClose={() => setIsCopilotOpen(false)}
          onCreateElements={(newElements) => {
            newElements.forEach(element => addElement(element));
          }}
          elements={elements}
          viewport={viewport}
        />
      )}

      {/* Text to Chart Modal - Enhanced with scrolling */}
      {isTextToChartOpen && (
        <TextToChartModal
          onClose={() => setIsTextToChartOpen(false)}
          onCreateChart={(chartElements) => {
            chartElements.forEach(element => addElement(element));
          }}
          viewport={viewport}
        />
      )}

      {/* Knowledge Panel */}
      {isKnowledgeOpen && (
        <KnowledgePanel
          knowledge={knowledge}
          onClose={() => setIsKnowledgeOpen(false)}
          elements={elements}
          onUpdateElement={updateElement}
        />
      )}

      {/* Template Gallery */}
      {isTemplateGalleryOpen && (
        <TemplateGallery
          templates={templates}
          onClose={() => setIsTemplateGalleryOpen(false)}
          onApplyTemplate={(templateElements) => {
            templateElements.forEach(element => addElement(element));
          }}
          elements={elements}
          viewport={viewport}
        />
      )}

      {/* Integrations Panel */}
      {isIntegrationsOpen && (
        <IntegrationsPanel
          integrations={integrations}
          onClose={() => setIsIntegrationsOpen(false)}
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