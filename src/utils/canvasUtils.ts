import { Point, ViewportState, CanvasElement, SelectionBox, TextElement, ShapeElement, ConnectorElement, SketchElement } from '../types/canvas';

export const screenToCanvas = (screenPoint: Point, viewport: ViewportState): Point => {
  return {
    x: (screenPoint.x - viewport.x) / viewport.zoom,
    y: (screenPoint.y - viewport.y) / viewport.zoom,
  };
};

export const canvasToScreen = (canvasPoint: Point, viewport: ViewportState): Point => {
  return {
    x: canvasPoint.x * viewport.zoom + viewport.x,
    y: canvasPoint.y * viewport.zoom + viewport.y,
  };
};

export const getMousePos = (event: MouseEvent | TouchEvent, canvas: HTMLCanvasElement): Point => {
  const rect = canvas.getBoundingClientRect();
  
  if ('touches' in event && event.touches.length > 0) {
    return {
      x: event.touches[0].clientX - rect.left,
      y: event.touches[0].clientY - rect.top,
    };
  } else if ('clientX' in event) {
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }
  
  return { x: 0, y: 0 };
};

export const distance = (p1: Point, p2: Point): number => {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
};

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

export const snapToGrid = (point: Point, gridSize: number, snapEnabled: boolean = true): Point => {
  if (!snapEnabled) return point;
  
  return {
    x: Math.round(point.x / gridSize) * gridSize,
    y: Math.round(point.y / gridSize) * gridSize,
  };
};

export const snapPointToGrid = (
  screenPoint: Point, 
  viewport: ViewportState, 
  gridSize: number, 
  snapEnabled: boolean = true
): Point => {
  const canvasPoint = screenToCanvas(screenPoint, viewport);
  const snappedPoint = snapToGrid(canvasPoint, gridSize, snapEnabled);
  return snappedPoint;
};

export const normalizeSelectionBox = (selectionBox: SelectionBox): SelectionBox => {
  const { startPoint, endPoint } = selectionBox;
  return {
    startPoint: {
      x: Math.min(startPoint.x, endPoint.x),
      y: Math.min(startPoint.y, endPoint.y),
    },
    endPoint: {
      x: Math.max(startPoint.x, endPoint.x),
      y: Math.max(startPoint.y, endPoint.y),
    },
  };
};

export const isElementInSelectionBox = (element: CanvasElement, selectionBox: SelectionBox): boolean => {
  const normalized = normalizeSelectionBox(selectionBox);
  const elementBounds = getElementBounds(element);
  
  return (
    elementBounds.x >= normalized.startPoint.x &&
    elementBounds.y >= normalized.startPoint.y &&
    elementBounds.x + elementBounds.width <= normalized.endPoint.x &&
    elementBounds.y + elementBounds.height <= normalized.endPoint.y
  );
};

export const getElementBounds = (element: CanvasElement): { x: number; y: number; width: number; height: number } => {
  switch (element.type) {
    case 'text': {
      const textData = element.data as { width?: number; height?: number };
      return {
        x: element.position.x,
        y: element.position.y,
        width: textData.width || 100,
        height: textData.height || 20,
      };
    }
    case 'rectangle':
    case 'circle': {
      const shapeData = element.data as { width?: number; height?: number };
      return {
        x: element.position.x,
        y: element.position.y,
        width: shapeData.width || 100,
        height: shapeData.height || 100,
      };
    }
    case 'connector': {
      const connectorData = element.data as { endPoint: Point };
      const minX = Math.min(element.position.x, connectorData.endPoint.x);
      const minY = Math.min(element.position.y, connectorData.endPoint.y);
      const maxX = Math.max(element.position.x, connectorData.endPoint.x);
      const maxY = Math.max(element.position.y, connectorData.endPoint.y);
      return {
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
      };
    }
    case 'sketch': {
      const sketchData = element.data as { points?: Point[] };
      const points = sketchData.points || [];
      if (points.length === 0) {
        return { x: element.position.x, y: element.position.y, width: 1, height: 1 };
      }
      const xs = points.map((p: Point) => p.x);
      const ys = points.map((p: Point) => p.y);
      const minSketchX = Math.min(...xs);
      const minSketchY = Math.min(...ys);
      const maxSketchX = Math.max(...xs);
      const maxSketchY = Math.max(...ys);
      return {
        x: minSketchX,
        y: minSketchY,
        width: maxSketchX - minSketchX,
        height: maxSketchY - minSketchY,
      };
    }
    default:
      return { x: element.position.x, y: element.position.y, width: 1, height: 1 };
  }
};