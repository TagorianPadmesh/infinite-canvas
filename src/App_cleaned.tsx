import React, { useCallback, useState, useEffect } from 'react';
import { InfiniteCanvas } from './components/Canvas/InfiniteCanvas';
import { FloatingToolbar } from './components/Toolbar/FloatingToolbar';
import { PropertiesPanel } from './components/Toolbar/PropertiesPanel';
import { StatusBar } from './components/StatusBar/StatusBar';
import { AICopilot } from './components/AICopilot/AICopilot';
import { TextToChartModal } from './components/AICopilot/TextToChartModal';
import { CommentsPanel } from './components/Comments/CommentsPanel';
import { CommentIndicator } from './components/Comments/CommentIndicator';
import { KnowledgePanel } from './components/Knowledge/KnowledgePanel';
import { TemplateGallery } from './components/Templates/TemplateGallery';
import { IntegrationsPanel } from './components/Integrations/IntegrationsPanel';
import { PresentationMode } from './components/Presentation/PresentationMode';
import { useCanvasState } from './hooks/useCanvasState';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useKnowledge } from './hooks/useKnowledge';
import { useTemplates } from './hooks/useTemplates';
import { useIntegrations } from './hooks/useIntegrations';
import { usePresentation } from './hooks/usePresentation';
import { clamp } from './utils/canvasUtils';
import { CanvasExporter, downloadFile } from './utils/canvasExporter';
import { Tool, CanvasElement } from './types/canvas';

function App() {
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isTextToChartOpen, setIsTextToChartOpen] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [isKnowledgeOpen, setIsKnowledgeOpen] = useState(false);
  const [isTemplateGalleryOpen, setIsTemplateGalleryOpen] = useState(false);
  const [isIntegrationsOpen, setIsIntegrationsOpen] = useState(false);
  const [isPresentationOpen, setIsPresentationOpen] = useState(false);
  const [isToolbarVisible, setIsToolbarVisible] = useState(true);

  // Canvas state management
  const {
    elements,
    selectedTool,
    selectedElements,
    viewport,
    isSelectMode,
    createElement,
    updateElement,
    deleteElement,
    addElement,
    selectElement,
    deselectAll,
    updateViewport,
    setTool,
    toggleSelectMode,
    deleteSelectedElements,
    duplicateSelectedElements,
    bringToFront,
    sendToBack,
    groupSelectedElements,
    ungroupSelectedElements,
    setElementStyle,
    undo,
    redo,
    canUndo,
    canRedo,
    clearAll
  } = useCanvasState();

  // Knowledge management
  const knowledge = useKnowledge({
    elements,
    onNotification: (message, type) => {
      console.log(`${type}: ${message}`);
    }
  });

  // Template management
  const templates = useTemplates({
    elements,
    viewport,
    onNotification: (message, type) => {
      console.log(`${type}: ${message}`);
    }
  });

  // Integrations
  const integrations = useIntegrations({
    elements,
    onNotification: (message, type) => {
      console.log(`${type}: ${message}`);
    }
  });

  // Presentation mode
  const presentation = usePresentation({
    elements: elements,
    viewport: viewport,
    onViewportChange: updateViewport,
    onNotification: (message, type) => {
      console.log(`${type}: ${message}`);
    }
  });

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onUndo: undo,
    onRedo: redo,
    onDelete: deleteSelectedElements,
    onDuplicate: duplicateSelectedElements,
    onSelectAll: () => elements.forEach(el => selectElement(el.id, true)),
    onEscape: () => {
      deselectAll();
      setIsCopilotOpen(false);
      setIsTextToChartOpen(false);
      setIsCommentsOpen(false);
      setIsKnowledgeOpen(false);
      setIsTemplateGalleryOpen(false);
      setIsIntegrationsOpen(false);
      setIsPresentationOpen(false);
    }
  });

  const handleExport = useCallback(async (format: 'json' | 'png' | 'svg' | 'pdf') => {
    const exporter = new CanvasExporter();
    
    if (format === 'json') {
      const data = exporter.exportToJSON(elements, viewport);
      downloadFile(JSON.stringify(data, null, 2), 'canvas.json', 'application/json');
    } else {
      try {
        const canvas = document.querySelector('canvas') as HTMLCanvasElement;
        if (!canvas) return;
        
        const imageData = await exporter.exportToImage(elements, viewport, canvas, format);
        downloadFile(imageData, `canvas.${format}`, format === 'png' ? 'image/png' : 'image/svg+xml');
      } catch (error) {
        console.error('Export failed:', error);
      }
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
          clearAll();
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
  }, [addElement, clearAll, updateViewport]);

  const zoomIn = useCallback(() => {
    const newZoom = clamp(viewport.zoom * 1.2, 0.1, 5);
    updateViewport({ ...viewport, zoom: newZoom });
  }, [viewport, updateViewport]);

  const zoomOut = useCallback(() => {
    const newZoom = clamp(viewport.zoom / 1.2, 0.1, 5);
    updateViewport({ ...viewport, zoom: newZoom });
  }, [viewport, updateViewport]);

  const resetZoom = useCallback(() => {
    updateViewport({ ...viewport, zoom: 1 });
  }, [viewport, updateViewport]);

  const fitToView = useCallback(() => {
    if (elements.length === 0) return;

    const bounds = elements.reduce((acc, element) => {
      const left = element.position.x;
      const top = element.position.y;
      const right = element.position.x + (element.data.width || 100);
      const bottom = element.position.y + (element.data.height || 100);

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

  if (isPresentationOpen) {
    return (
      <PresentationMode
        slides={presentation.slides}
        currentSlide={presentation.currentSlide}
        isPlaying={presentation.isPlaying}
        settings={presentation.settings}
        onNextSlide={presentation.nextSlide}
        onPrevSlide={presentation.prevSlide}
        onGoToSlide={presentation.goToSlide}
        onTogglePlayback={presentation.togglePlayback}
        onPausePresentation={presentation.pausePresentation}
        onClosePresentation={() => setIsPresentationOpen(false)}
        onUpdateSettings={presentation.updateSettings}
      />
    );
  }

  return (
    <div className="relative w-full h-screen bg-gray-50 overflow-hidden">
      <InfiniteCanvas
        elements={elements}
        selectedTool={selectedTool}
        selectedElements={selectedElements}
        viewport={viewport}
        isSelectMode={isSelectMode}
        onCreate={createElement}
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
          onClearAll={clearAll}
          onOpenCopilot={() => setIsCopilotOpen(true)}
          onOpenTextToChart={() => setIsTextToChartOpen(true)}
          onOpenComments={() => setIsCommentsOpen(true)}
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

      {/* Text to Chart Modal */}
      {isTextToChartOpen && (
        <TextToChartModal
          onClose={() => setIsTextToChartOpen(false)}
          onCreateChart={(chartElements) => {
            chartElements.forEach(element => addElement(element));
          }}
          viewport={viewport}
        />
      )}

      {/* Comments Panel */}
      {isCommentsOpen && (
        <CommentsPanel
          onClose={() => setIsCommentsOpen(false)}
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
    </div>
  );
}

export default App;