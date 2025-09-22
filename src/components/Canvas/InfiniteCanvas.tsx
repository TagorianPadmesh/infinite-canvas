import React, { useRef, useEffect, useCallback } from 'react';
import { CanvasRenderer } from './CanvasRenderer';
import { InlineTextEditor } from './InlineTextEditor';
import { getMousePos, screenToCanvas, generateId, clamp, snapPointToGrid, isElementInSelectionBox, normalizeSelectionBox } from '../../utils/canvasUtils';
import { Point, TextElement, ShapeElement, ConnectorElement, SketchElement, CanvasState, ViewportState, CanvasElement } from '../../types/canvas';

interface InfiniteCanvasProps {
  className?: string;
  state: CanvasState;
  updateViewport: (viewport: Partial<ViewportState>) => void;
  addElement: (element: CanvasElement) => void;
  updateElement: (id: string, updates: Partial<CanvasElement>) => void;
  deleteElement: (id: string) => void;
  selectElement: (id: string, addToSelection?: boolean) => void;
  selectMultipleElements: (elementIds: string[]) => void;
  toggleElementSelection: (id: string) => void;
  clearSelection: () => void;
  setDrawing: (isDrawing: boolean) => void;
  setDragging: (isDragging: boolean) => void;
  setEditingText: (elementId?: string) => void;
  setDragState: (dragState?: CanvasState['dragState']) => void;
  setSelectionBox: (selectionBox?: CanvasState['selectionBox']) => void;
}

export const InfiniteCanvas: React.FC<InfiniteCanvasProps> = ({
  className,
  state,
  updateViewport,
  addElement,
  updateElement,
  deleteElement, // Currently unused but required by interface
  selectElement,
  selectMultipleElements,
  toggleElementSelection,
  clearSelection,
  setDrawing,
  setDragging,
  setEditingText,
  setDragState,
  setSelectionBox,
}) => {
  // Provide default state if undefined
  const safeState = state || {
    viewport: { x: 0, y: 0, zoom: 1 },
    elements: [],
    selectedElementIds: [],
    currentTool: 'select' as const,
    isDrawing: false,
    isDragging: false,
    editingTextId: undefined,
    dragState: undefined,
    gridEnabled: true,
    gridSize: 20,
    snapEnabled: true,
    selectionBox: undefined,
  };

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<CanvasRenderer | null>(null);
  const animationFrameRef = useRef<number>();
  const lastMousePos = useRef<Point>({ x: 0, y: 0 });
  const isDraggingCanvas = useRef(false);
  const currentSketchElement = useRef<string | null>(null);
  const animationId = useRef<number | null>(null);
  const targetViewport = useRef<ViewportState>(safeState.viewport);
  const currentViewport = useRef<ViewportState>(safeState.viewport);

  // Smooth panning animation
  const smoothUpdateViewport = useCallback((newViewport: Partial<ViewportState>) => {
    const current = { ...safeState.viewport, ...newViewport };
    targetViewport.current = current;
    
    const animate = () => {
      const current = currentViewport.current;
      const target = targetViewport.current;
      
      // Lerp factor for smooth animation
      const lerpFactor = 0.15;
      
      const newX = current.x + (target.x - current.x) * lerpFactor;
      const newY = current.y + (target.y - current.y) * lerpFactor;
      const newZoom = current.zoom + (target.zoom - current.zoom) * lerpFactor;
      
      currentViewport.current = { x: newX, y: newY, zoom: newZoom };
      
      // Check if we're close enough to the target
      const deltaX = Math.abs(target.x - newX);
      const deltaY = Math.abs(target.y - newY);
      const deltaZoom = Math.abs(target.zoom - newZoom);
      
      if (deltaX > 0.1 || deltaY > 0.1 || deltaZoom > 0.001) {
        animationId.current = requestAnimationFrame(animate);
      } else {
        // Snap to final position
        currentViewport.current = target;
        animationId.current = null;
      }
      
      updateViewport(currentViewport.current);
    };
    
    if (animationId.current) {
      cancelAnimationFrame(animationId.current);
    }
    animationId.current = requestAnimationFrame(animate);
  }, [safeState.viewport, updateViewport]);

  // Update refs when viewport changes
  useEffect(() => {
    targetViewport.current = safeState.viewport;
    currentViewport.current = safeState.viewport;
  }, [safeState.viewport]);

  // Helper function to find element at position
  const findElementAt = useCallback((position: Point, elements: CanvasElement[]): CanvasElement | null => {
    // Search from top to bottom (reverse order)
    for (let i = elements.length - 1; i >= 0; i--) {
      const element = elements[i];
      
      if (element.type === 'text' || element.type === 'rectangle' || element.type === 'circle') {
        const elementData = element.data as { width?: number; height?: number };
        const bounds = {
          left: element.position.x,
          top: element.position.y,
          right: element.position.x + (elementData.width || 100),
          bottom: element.position.y + (elementData.height || 100),
        };
        
        if (position.x >= bounds.left && position.x <= bounds.right &&
            position.y >= bounds.top && position.y <= bounds.bottom) {
          return element;
        }
      } else if (element.type === 'sketch') {
        // For sketch elements, check if point is near any line segment
        const sketchElement = element as SketchElement;
        const threshold = 10;
        
        for (let j = 0; j < sketchElement.data.points.length - 1; j++) {
          const p1 = sketchElement.data.points[j];
          const p2 = sketchElement.data.points[j + 1];
          
          const distance = distanceToLineSegment(position, p1, p2);
          if (distance < threshold) {
            return element;
          }
        }
      }
    }
    return null;
  }, []);

  // Helper function to get element bounds
  const getElementBounds = useCallback((element: CanvasElement) => {
    if (element.type === 'text' || element.type === 'rectangle' || element.type === 'circle') {
      const elementData = element.data as { width?: number; height?: number };
      return {
        x: element.position.x - 5,
        y: element.position.y - 5,
        width: (elementData.width || 100) + 10,
        height: (elementData.height || 100) + 10,
      };
    }
    return null;
  }, []);

  // Helper function to detect resize handle
  const getResizeHandle = useCallback((position: Point, element: CanvasElement): string | null => {
    const bounds = getElementBounds(element);
    if (!bounds) return null;

    const handleSize = 8;
    const tolerance = 4;

    // Corner handles
    const handles = [
      { name: 'nw', x: bounds.x, y: bounds.y },
      { name: 'ne', x: bounds.x + bounds.width, y: bounds.y },
      { name: 'se', x: bounds.x + bounds.width, y: bounds.y + bounds.height },
      { name: 'sw', x: bounds.x, y: bounds.y + bounds.height },
      // Edge handles
      { name: 'n', x: bounds.x + bounds.width / 2, y: bounds.y },
      { name: 'e', x: bounds.x + bounds.width, y: bounds.y + bounds.height / 2 },
      { name: 's', x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height },
      { name: 'w', x: bounds.x, y: bounds.y + bounds.height / 2 },
    ];

    for (const handle of handles) {
      if (
        Math.abs(position.x - handle.x) <= handleSize / 2 + tolerance &&
        Math.abs(position.y - handle.y) <= handleSize / 2 + tolerance
      ) {
        return handle.name;
      }
    }

    return null;
  }, [getElementBounds]);

  // Helper function to calculate new dimensions during resize
  const calculateResize = useCallback((
    initialData: Record<string, unknown>,
    handle: string,
    deltaX: number,
    deltaY: number
  ): Record<string, unknown> => {
    const data = { ...initialData };
    const width = data.width as number || 100;
    const height = data.height as number || 100;

    switch (handle) {
      case 'nw': // Top-left
        return {
          ...data,
          width: Math.max(20, width - deltaX),
          height: Math.max(20, height - deltaY),
        };
      case 'ne': // Top-right
        return {
          ...data,
          width: Math.max(20, width + deltaX),
          height: Math.max(20, height - deltaY),
        };
      case 'se': // Bottom-right
        return {
          ...data,
          width: Math.max(20, width + deltaX),
          height: Math.max(20, height + deltaY),
        };
      case 'sw': // Bottom-left
        return {
          ...data,
          width: Math.max(20, width - deltaX),
          height: Math.max(20, height + deltaY),
        };
      case 'n': // Top
        return {
          ...data,
          height: Math.max(20, height - deltaY),
        };
      case 'e': // Right
        return {
          ...data,
          width: Math.max(20, width + deltaX),
        };
      case 's': // Bottom
        return {
          ...data,
          height: Math.max(20, height + deltaY),
        };
      case 'w': // Left
        return {
          ...data,
          width: Math.max(20, width - deltaX),
        };
      default:
        return data;
    }
  }, []);

  // Helper function to calculate distance from point to line segment
  const distanceToLineSegment = (point: Point, lineStart: Point, lineEnd: Point): number => {
    const A = point.x - lineStart.x;
    const B = point.y - lineStart.y;
    const C = lineEnd.x - lineStart.x;
    const D = lineEnd.y - lineStart.y;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    
    if (lenSq === 0) return Math.sqrt(A * A + B * B);
    
    let param = dot / lenSq;
    param = Math.max(0, Math.min(1, param));
    
    const xx = lineStart.x + param * C;
    const yy = lineStart.y + param * D;
    
    const dx = point.x - xx;
    const dy = point.y - yy;
    
    return Math.sqrt(dx * dx + dy * dy);
  };
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      
      // Scale the context to ensure correct drawing operations
      ctx.scale(dpr, dpr);
      
      // Set display size (css pixels)
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    rendererRef.current = new CanvasRenderer(ctx);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  // Render loop
  const render = useCallback(() => {
    if (!rendererRef.current) {
      return;
    }

    rendererRef.current.clear();
    
    // Render grid if enabled
    if (safeState.gridEnabled) {
      rendererRef.current.renderGrid(safeState.viewport, safeState.gridSize);
    }
    
    rendererRef.current.renderElements(safeState.elements, safeState.viewport);
    
    // Render selection box if active
    if (safeState.selectionBox) {
      rendererRef.current.renderSelectionBox(safeState.selectionBox, safeState.viewport);
    }
  }, [safeState.viewport, safeState.elements, safeState.gridEnabled, safeState.gridSize, safeState.selectionBox]);

  useEffect(() => {
    const animate = () => {
      render();
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [render]);

  // Mouse event handlers
  const handleMouseDown = useCallback((event: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    event.preventDefault();
    const mousePos = getMousePos(event.nativeEvent, canvas);
    let canvasPos = screenToCanvas(mousePos, state.viewport);
    
    // Apply grid snapping if enabled
    if (state.snapEnabled) {
      canvasPos = snapPointToGrid(mousePos, state.viewport, state.gridSize, state.snapEnabled);
    }
    
    lastMousePos.current = mousePos;

    if (state.currentTool === 'pan' || event.button === 1 || (event.button === 0 && event.ctrlKey)) {
      isDraggingCanvas.current = true;
      setDragging(true);
      canvas.style.cursor = 'grabbing';
    } else if (state.currentTool === 'select') {
      // Enhanced selection tool with element detection and manipulation
      const selectedElement = findElementAt(canvasPos, state.elements);
      
      if (selectedElement && selectedElement.selected) {
        // Check if clicking on a resize handle
        const resizeHandle = getResizeHandle(canvasPos, selectedElement);
        
        if (resizeHandle) {
          // Start resize operation
          setDragState({
            type: 'resize',
            elementId: selectedElement.id,
            resizeHandle,
            startPosition: canvasPos,
            initialElementData: { ...selectedElement.data },
          });
          setDragging(true);
        } else {
          // Start move operation
          setDragState({
            type: 'move',
            elementId: selectedElement.id,
            startPosition: canvasPos,
          });
          setDragging(true);
        }
      } else if (selectedElement) {
        // Select the element under cursor
        if (event.shiftKey) {
          toggleElementSelection(selectedElement.id);
        } else {
          selectElement(selectedElement.id, false);
        }
        setDragState({
          type: 'move',
          elementId: selectedElement.id,
          startPosition: canvasPos,
        });
        setDragging(true);
      } else {
        // Start selection box or clear selection
        if (!event.shiftKey) {
          clearSelection();
        }
        
        // Start selection box
        setSelectionBox({
          startPoint: canvasPos,
          endPoint: canvasPos,
        });
        setDragState({
          type: 'selection',
          startPosition: canvasPos,
        });
        setDragging(true);
      }
    } else if (state.currentTool === 'text') {
      // Enhanced text tool with immediate editing
      const textElement: TextElement = {
        id: generateId(),
        type: 'text',
        position: canvasPos,
        data: {
          content: '',
          fontSize: 18,
          color: '#ffffff',
          width: 200,
          height: 30,
        },
      };
      addElement(textElement);
      selectElement(textElement.id);
      
      // Immediately enter edit mode
      setTimeout(() => {
        setEditingText(textElement.id);
      }, 50);
    } else if (state.currentTool === 'rectangle') {
      // Enhanced rectangle tool with drag-to-create
      const rectElement: ShapeElement = {
        id: generateId(),
        type: 'rectangle',
        position: canvasPos,
        data: {
          width: 50, // Start with visible size
          height: 30,
          fillColor: `${state.currentColor || '#3b82f6'}33`, // Add transparency
          strokeColor: state.currentColor || '#3b82f6',
          strokeWidth: 2,
        },
      };
      addElement(rectElement);
      selectElement(rectElement.id);
      setDrawing(true);
      currentSketchElement.current = rectElement.id; // Use for drag-resize
    } else if (state.currentTool === 'circle') {
      // Enhanced circle tool with better proportions
      const circleElement: ShapeElement = {
        id: generateId(),
        type: 'circle',
        position: canvasPos,
        data: {
          width: 50, // Start with visible size
          height: 50,
          fillColor: `${state.currentColor || '#10b981'}33`, // Add transparency
          strokeColor: state.currentColor || '#10b981',
          strokeWidth: 3,
        },
      };
      addElement(circleElement);
      selectElement(circleElement.id);
      setDrawing(true);
      currentSketchElement.current = circleElement.id; // Use for drag-resize
    } else if (state.currentTool === 'sketch') {
      // Enhanced sketch tool with pressure simulation
      const sketchElement: SketchElement = {
        id: generateId(),
        type: 'sketch',
        position: canvasPos,
        data: {
          points: [canvasPos],
          strokeColor: state.currentColor || '#f59e0b',
          strokeWidth: 4,
        },
      };
      addElement(sketchElement);
      currentSketchElement.current = sketchElement.id;
      setDrawing(true);
    } else if (state.currentTool === 'connector') {
      // Enhanced connector tool with smart curved connections
      const targetElement = findElementAt(canvasPos, state.elements);
      
      const connectorElement: ConnectorElement = {
        id: generateId(),
        type: 'connector',
        position: canvasPos,
        data: {
          startPoint: canvasPos,
          endPoint: { x: canvasPos.x + 100, y: canvasPos.y },
          strokeColor: '#8b5cf6',
          strokeWidth: 2,
          startElementId: targetElement?.id,
          endElementId: undefined,
          curveType: 'auto', // Default to auto-curved connectors
        },
      };
      addElement(connectorElement);
      selectElement(connectorElement.id);
      setDrawing(true);
      currentSketchElement.current = connectorElement.id;
    }
  }, [state.currentTool, state.currentColor, state.viewport, state.elements, state.snapEnabled, state.gridSize, addElement, setDragging, setDrawing, selectElement, toggleElementSelection, clearSelection, findElementAt, setEditingText, getResizeHandle, setDragState, setSelectionBox]);

  const handleMouseMove = useCallback((event: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const mousePos = getMousePos(event.nativeEvent, canvas);
    let canvasPos = screenToCanvas(mousePos, state.viewport);
    
    // Apply grid snapping if enabled (except during canvas panning)
    if (state.snapEnabled && !isDraggingCanvas.current) {
      canvasPos = snapPointToGrid(mousePos, state.viewport, state.gridSize, state.snapEnabled);
    }

    // Handle canvas panning with smooth interpolation
    if (isDraggingCanvas.current) {
      const deltaX = mousePos.x - lastMousePos.current.x;
      const deltaY = mousePos.y - lastMousePos.current.y;
      
      // Apply momentum-based panning for smoothness
      const momentum = 1.2;
      const newX = state.viewport.x + deltaX * momentum;
      const newY = state.viewport.y + deltaY * momentum;
      
      // Use immediate update for panning (not smooth) for responsiveness
      updateViewport({
        x: newX,
        y: newY,
      });
    // Handle element dragging and resizing
    } else if (state.dragState && state.isDragging) {
      const deltaX = canvasPos.x - state.dragState.startPosition.x;
      const deltaY = canvasPos.y - state.dragState.startPosition.y;
      
      if (state.dragState.type === 'move') {
        // Move element
        const element = state.elements.find(el => el.id === state.dragState!.elementId);
        if (element && state.dragState.elementId) {
          updateElement(state.dragState.elementId, {
            position: {
              x: element.position.x + deltaX,
              y: element.position.y + deltaY,
            },
          });
          
          // Update drag state start position for smooth dragging
          setDragState({
            ...state.dragState,
            startPosition: canvasPos,
          });
        }
      } else if (state.dragState.type === 'resize') {
        // Resize element
        const element = state.elements.find(el => el.id === state.dragState!.elementId);
        if (element && state.dragState.initialElementData && state.dragState.elementId) {
          const newData = calculateResize(
            state.dragState.initialElementData,
            state.dragState.resizeHandle!,
            deltaX,
            deltaY
          );
          
          updateElement(state.dragState.elementId, { data: newData });
        }
      } else if (state.dragState.type === 'selection') {
        // Update selection box
        setSelectionBox({
          startPoint: state.dragState.startPosition,
          endPoint: canvasPos,
        });
      }
    // Handle sketch drawing with pressure simulation
    } else if (state.isDrawing && currentSketchElement.current) {
      const element = state.elements.find(el => el.id === currentSketchElement.current);
      
      if (element?.type === 'sketch') {
        // Enhanced sketch drawing with distance filtering
        const sketchElement = element as SketchElement;
        const lastPoint = sketchElement.data.points[sketchElement.data.points.length - 1];
        const distance = Math.sqrt(
          Math.pow(canvasPos.x - lastPoint.x, 2) + Math.pow(canvasPos.y - lastPoint.y, 2)
        );
        
        // Only add point if moved enough distance for smoother lines
        if (distance > 2) {
          const updatedPoints = [...sketchElement.data.points, canvasPos];
          updateElement(currentSketchElement.current, {
            data: { ...sketchElement.data, points: updatedPoints }
          });
        }
      } else if (element?.type === 'rectangle' || element?.type === 'circle') {
        // Enhanced shape resizing during creation
        const shapeElement = element as ShapeElement;
        const startPos = shapeElement.position;
        const width = Math.abs(canvasPos.x - startPos.x);
        const height = Math.abs(canvasPos.y - startPos.y);
        
        // Maintain aspect ratio for circles
        const finalWidth = element.type === 'circle' ? Math.max(width, height) : width;
        const finalHeight = element.type === 'circle' ? Math.max(width, height) : height;
        
        updateElement(currentSketchElement.current, {
          data: { 
            ...shapeElement.data, 
            width: Math.max(finalWidth, 10),
            height: Math.max(finalHeight, 10)
          }
        });
      } else if (element?.type === 'connector') {
        // Enhanced connector drawing
        const connectorElement = element as ConnectorElement;
        const targetElement = findElementAt(canvasPos, state.elements.filter(el => el.id !== element.id));
        
        updateElement(currentSketchElement.current, {
          data: { 
            ...connectorElement.data, 
            endPoint: canvasPos,
            endElementId: targetElement?.id
          }
        });
      }
    }

    lastMousePos.current = mousePos;
  }, [state.viewport, state.isDrawing, state.elements, state.dragState, state.isDragging, state.snapEnabled, state.gridSize, updateViewport, updateElement, findElementAt, setDragState, setSelectionBox, calculateResize]);

  const handleMouseUp = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Handle selection box completion
    if (state.dragState?.type === 'selection' && state.selectionBox) {
      const normalizedBox = normalizeSelectionBox(state.selectionBox);
      const selectedElements = state.elements.filter(element => 
        isElementInSelectionBox(element, normalizedBox)
      );
      
      if (selectedElements.length > 0) {
        selectMultipleElements(selectedElements.map(el => el.id));
      }
      
      setSelectionBox(undefined);
    }

    isDraggingCanvas.current = false;
    setDragging(false);
    setDrawing(false);
    setDragState(undefined);
    currentSketchElement.current = null;
    canvas.style.cursor = 'default';
    canvas.style.cursor = state.currentTool === 'pan' ? 'grab' : 'default';
  }, [state.dragState, state.selectionBox, state.elements, state.currentTool, selectMultipleElements, setSelectionBox, setDragging, setDrawing, setDragState]);

  const handleWheel = useCallback((event: React.WheelEvent) => {
    event.preventDefault();
    
    const canvas = canvasRef.current;
    if (!canvas) return;

    const mousePos = getMousePos(event.nativeEvent, canvas);
    
    // Smoother zoom with smaller increments
    const zoomFactor = event.deltaY > 0 ? 0.95 : 1.05;
    const newZoom = clamp(state.viewport.zoom * zoomFactor, 0.1, 5);

    // Zoom towards mouse position with smooth interpolation
    const zoomRatio = newZoom / state.viewport.zoom;
    const newX = mousePos.x - (mousePos.x - state.viewport.x) * zoomRatio;
    const newY = mousePos.y - (mousePos.y - state.viewport.y) * zoomRatio;

    // Use smooth viewport update for zooming
    smoothUpdateViewport({
      x: newX,
      y: newY,
      zoom: newZoom,
    });
  }, [state.viewport, smoothUpdateViewport]);

  // Update cursor based on current tool
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const cursorMap = {
      select: 'default',
      pan: 'grab',
      text: 'text',
      rectangle: 'crosshair',
      circle: 'crosshair',
      connector: 'crosshair',
      sketch: 'crosshair',
    };

    canvas.style.cursor = cursorMap[state.currentTool] || 'default';
  }, [state.currentTool]);

  // Double-click handler for text editing
  const handleDoubleClick = useCallback((event: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const mousePos = getMousePos(event.nativeEvent, canvas);
    const canvasPos = screenToCanvas(mousePos, state.viewport);
    
    const clickedElement = findElementAt(canvasPos, state.elements);
    
    if (clickedElement && clickedElement.type === 'text') {
      setEditingText(clickedElement.id);
    }
  }, [state.elements, state.viewport, findElementAt, setEditingText]);

  // Text editing handlers
  const handleSaveText = useCallback((newContent: string) => {
    if (state.editingTextId) {
      const element = state.elements.find(el => el.id === state.editingTextId);
      if (element && element.type === 'text') {
        updateElement(state.editingTextId, {
          data: {
            ...element.data,
            content: newContent,
          },
        });
      }
      setEditingText(undefined);
    }
  }, [state.editingTextId, state.elements, updateElement, setEditingText]);

  const handleCancelTextEdit = useCallback(() => {
    setEditingText(undefined);
  }, [setEditingText]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        className={`${className} select-none w-full h-full`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        onContextMenu={(e) => e.preventDefault()}
        style={{ touchAction: 'none', backgroundColor: '#1f2937' }}
      />
      
      {/* Inline text editor */}
      {state.editingTextId && (() => {
        const editingElement = state.elements.find(el => el.id === state.editingTextId);
        if (editingElement && editingElement.type === 'text') {
          return (
            <InlineTextEditor
              element={editingElement as TextElement}
              viewportX={state.viewport.x}
              viewportY={state.viewport.y}
              zoom={state.viewport.zoom}
              onSave={handleSaveText}
              onCancel={handleCancelTextEdit}
            />
          );
        }
        return null;
      })()}
    </div>
  );
};