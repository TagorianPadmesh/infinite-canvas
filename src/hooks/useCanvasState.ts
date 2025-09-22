import { useState, useCallback } from 'react';
import { CanvasState, CanvasElement, ViewportState, Tool } from '../types/canvas';
import { useCommandHistory } from './useCommandHistory';
import { AddElementCommand, DeleteElementCommand, UpdateElementCommand } from '../utils/commands';

const initialViewport: ViewportState = {
  x: 0,
  y: 0,
  zoom: 1,
};

const initialState: CanvasState = {
  viewport: initialViewport,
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
  currentColor: '#3b82f6', // Default blue color
};

export const useCanvasState = () => {
  const [state, setState] = useState<CanvasState>(initialState);
  const commandHistory = useCommandHistory();

  const updateViewport = useCallback((viewport: Partial<ViewportState>) => {
    setState(prev => ({
      ...prev,
      viewport: { ...prev.viewport, ...viewport }
    }));
  }, []);

  const setTool = useCallback((tool: Tool) => {
    setState(prev => ({ ...prev, currentTool: tool, selectedElementIds: [] }));
  }, []);

  const addElement = useCallback((element: CanvasElement) => {
    const command = new AddElementCommand(
      { element },
      (el: CanvasElement) => {
        setState(prev => ({
          ...prev,
          elements: [...prev.elements, el]
        }));
      },
      (id: string) => {
        setState(prev => ({
          ...prev,
          elements: prev.elements.filter(el => el.id !== id),
          selectedElementIds: prev.selectedElementIds.filter(selectedId => selectedId !== id)
        }));
      }
    );
    commandHistory.executeCommand(command);
  }, [commandHistory]);

  const updateElement = useCallback((id: string, updates: Partial<CanvasElement>) => {
    // Get current element for undo data
    const currentElement = state.elements.find(el => el.id === id);
    if (!currentElement) return;

    const command = new UpdateElementCommand(
      {
        elementId: id,
        oldData: { ...currentElement },
        newData: { ...currentElement, ...updates }
      },
      (elementId: string, elementUpdates: Partial<CanvasElement>) => {
        setState(prev => ({
          ...prev,
          elements: prev.elements.map(el => 
            el.id === elementId ? { ...el, ...elementUpdates } : el
          )
        }));
      }
    );
    commandHistory.executeCommand(command);
  }, [state.elements, commandHistory]);

  const deleteElement = useCallback((id: string) => {
    const elementToDelete = state.elements.find(el => el.id === id);
    if (!elementToDelete) return;

    const elementIndex = state.elements.findIndex(el => el.id === id);

    const command = new DeleteElementCommand(
      { element: elementToDelete, index: elementIndex },
      (el: CanvasElement) => {
        setState(prev => ({
          ...prev,
          elements: [...prev.elements, el]
        }));
      },
      (elementId: string) => {
        setState(prev => ({
          ...prev,
          elements: prev.elements.filter(el => el.id !== elementId),
          selectedElementIds: prev.selectedElementIds.filter(selectedId => selectedId !== elementId)
        }));
      }
    );
    commandHistory.executeCommand(command);
  }, [state.elements, commandHistory]);

  const selectElement = useCallback((id: string, addToSelection = false) => {
    setState(prev => ({
      ...prev,
      elements: prev.elements.map(el => ({
        ...el,
        selected: addToSelection ? (el.selected || el.id === id) : el.id === id
      })),
      selectedElementIds: addToSelection 
        ? [...prev.selectedElementIds, id]
        : [id]
    }));
  }, []);

  const clearSelection = useCallback(() => {
    setState(prev => ({ ...prev, selectedElementIds: [] }));
    setState(prev => ({
      ...prev,
      elements: prev.elements.map(el => ({ ...el, selected: false }))
    }));
  }, []);

  const selectMultipleElements = useCallback((elementIds: string[]) => {
    setState(prev => ({
      ...prev,
      elements: prev.elements.map(el => ({
        ...el,
        selected: elementIds.includes(el.id)
      })),
      selectedElementIds: elementIds
    }));
  }, []);

  const toggleElementSelection = useCallback((id: string) => {
    setState(prev => {
      const isSelected = prev.selectedElementIds.includes(id);
      const newSelectedIds = isSelected
        ? prev.selectedElementIds.filter(selectedId => selectedId !== id)
        : [...prev.selectedElementIds, id];
      
      return {
        ...prev,
        elements: prev.elements.map(el => ({
          ...el,
          selected: newSelectedIds.includes(el.id)
        })),
        selectedElementIds: newSelectedIds
      };
    });
  }, []);

  const setSelectionBox = useCallback((selectionBox?: CanvasState['selectionBox']) => {
    setState(prev => ({ ...prev, selectionBox }));
  }, []);

  const setDrawing = useCallback((isDrawing: boolean) => {
    setState(prev => ({ ...prev, isDrawing }));
  }, []);

  const setDragging = useCallback((isDragging: boolean) => {
    setState(prev => ({ ...prev, isDragging }));
  }, []);

  const setEditingText = useCallback((elementId?: string) => {
    setState(prev => ({ ...prev, editingTextId: elementId }));
  }, []);

  const setDragState = useCallback((dragState?: CanvasState['dragState']) => {
    setState(prev => ({ ...prev, dragState }));
  }, []);

  const toggleGrid = useCallback(() => {
    setState(prev => ({ ...prev, gridEnabled: !prev.gridEnabled }));
  }, []);

  const toggleSnap = useCallback(() => {
    setState(prev => ({ ...prev, snapEnabled: !prev.snapEnabled }));
  }, []);

  const setGridSize = useCallback((size: number) => {
    setState(prev => ({ ...prev, gridSize: size }));
  }, []);

  const setCurrentColor = useCallback((color: string) => {
    setState(prev => ({ ...prev, currentColor: color }));
  }, []);

  const resetCanvas = useCallback(() => {
    setState(initialState);
    commandHistory.clearHistory();
  }, [commandHistory]);

  return {
    state,
    updateViewport,
    setTool,
    addElement,
    updateElement,
    deleteElement,
    selectElement,
    selectMultipleElements,
    toggleElementSelection,
    clearSelection,
    setDrawing,
    setDragging,
    setEditingText,
    setDragState,
    setSelectionBox,
    toggleGrid,
    toggleSnap,
    setGridSize,
    setCurrentColor,
    resetCanvas,
    undo: commandHistory.undo,
    redo: commandHistory.redo,
    canUndo: commandHistory.canUndo,
    canRedo: commandHistory.canRedo,
  };
};