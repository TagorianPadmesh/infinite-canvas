export interface Point {
  x: number;
  y: number;
}

export interface ViewportState {
  x: number;
  y: number;
  zoom: number;
}

export interface Gradient {
  type: 'linear' | 'radial';
  stops: Array<{ offset: number; color: string }>;
  angle?: number; // For linear gradients (in degrees)
  center?: Point; // For radial gradients
  radius?: number; // For radial gradients
}

export interface Shadow {
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
}

export interface StrokeStyle {
  color: string;
  width: number;
  dashArray?: number[];
  lineCap?: 'butt' | 'round' | 'square';
  lineJoin?: 'miter' | 'round' | 'bevel';
}

export interface AdvancedStyle {
  fill?: string | Gradient;
  stroke?: StrokeStyle;
  shadow?: Shadow;
  opacity?: number;
}

export interface CanvasElement {
  id: string;
  type: 'text' | 'rectangle' | 'circle' | 'connector' | 'sketch';
  position: Point;
  data: Record<string, unknown>;
  selected?: boolean;
  style?: AdvancedStyle;
}

export interface TextElement extends CanvasElement {
  type: 'text';
  data: {
    content: string;
    fontSize: number;
    color: string;
    width: number;
    height: number;
  };
}

export interface ShapeElement extends CanvasElement {
  type: 'rectangle' | 'circle';
  data: {
    width: number;
    height: number;
    // Backward compatibility
    fillColor?: string;
    strokeColor?: string;
    strokeWidth?: number;
  };
}

export interface ConnectorElement extends CanvasElement {
  type: 'connector';
  data: {
    startPoint: Point;
    endPoint: Point;
    // Backward compatibility
    strokeColor?: string;
    strokeWidth?: number;
    startElementId?: string;
    endElementId?: string;
    curveType: 'straight' | 'curved' | 'auto';
    controlPoint1?: Point;
    controlPoint2?: Point;
  };
}

export interface SketchElement extends CanvasElement {
  type: 'sketch';
  data: {
    points: Point[];
    // Backward compatibility  
    strokeColor?: string;
    strokeWidth?: number;
  };
}

export type Tool = 'select' | 'text' | 'rectangle' | 'circle' | 'connector' | 'sketch' | 'pan';

export interface SelectionBox {
  startPoint: Point;
  endPoint: Point;
}

export interface CanvasState {
  viewport: ViewportState;
  elements: CanvasElement[];
  selectedElementIds: string[];
  currentTool: Tool;
  isDrawing: boolean;
  isDragging: boolean;
  editingTextId?: string;
  selectionBox?: SelectionBox;
  dragState?: {
    type: 'move' | 'resize' | 'selection';
    elementId?: string;
    resizeHandle?: string;
    startPosition: Point;
    initialElementData?: Record<string, unknown>;
  };
  gridEnabled: boolean;
  gridSize: number;
  snapEnabled: boolean;
  currentColor: string;
}