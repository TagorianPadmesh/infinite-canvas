import { CanvasElement, ViewportState, TextElement, ShapeElement, ConnectorElement, SketchElement, Point, SelectionBox } from '../../types/canvas';
import { applyAdvancedStyle, clearShadow, getDefaultStyle } from '../../utils/styleUtils';

export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
  }

  renderGrid(viewport: ViewportState, gridSize: number = 20) {
    const ctx = this.ctx;
    const scaledGridSize = gridSize * viewport.zoom;
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;

    // Calculate grid offset
    const offsetX = viewport.x % scaledGridSize;
    const offsetY = viewport.y % scaledGridSize;

    // Draw vertical lines
    for (let x = offsetX; x < width; x += scaledGridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Draw horizontal lines
    for (let y = offsetY; y < height; y += scaledGridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.restore();
  }

  renderElements(elements: CanvasElement[], viewport: ViewportState) {
    this.ctx.save();
    this.ctx.translate(viewport.x, viewport.y);
    this.ctx.scale(viewport.zoom, viewport.zoom);

    elements.forEach(element => {
      this.renderElement(element);
    });

    this.ctx.restore();
  }

  public renderElement(element: CanvasElement) {
    switch (element.type) {
      case 'text':
        this.renderText(element as TextElement);
        break;
      case 'rectangle':
        this.renderRectangle(element as ShapeElement);
        break;
      case 'circle':
        this.renderCircle(element as ShapeElement);
        break;
      case 'connector':
        this.renderConnector(element as ConnectorElement);
        break;
      case 'sketch':
        this.renderSketch(element as SketchElement);
        break;
    }

    // Render selection indicator
    if (element.selected) {
      this.renderSelection(element);
    }
  }

  private renderText(element: TextElement) {
    const ctx = this.ctx;
    const { position, data } = element;

    ctx.save();
    ctx.font = `${data.fontSize}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = data.color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const content = data.content || 'Double-click to edit';
    const isPlaceholder = !data.content;

    // Use a lighter color for placeholder text
    if (isPlaceholder) {
      ctx.fillStyle = data.color + '80'; // Add transparency
    }

    // Simple text wrapping
    const words = content.split(' ');
    const maxWidth = data.width;
    let line = '';
    let y = position.y;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;

      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, position.x, y);
        line = words[n] + ' ';
        y += data.fontSize * 1.2;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, position.x, y);

    ctx.restore();
  }

  private renderRectangle(element: ShapeElement) {
    const ctx = this.ctx;
    const { position, data } = element;
    const bounds = { x: position.x, y: position.y, width: data.width, height: data.height };

    ctx.save();
    
    // Apply advanced styling if available, otherwise use legacy styling
    if (element.style) {
      applyAdvancedStyle(ctx, element.style, bounds);
      
      if (element.style.fill) {
        ctx.fillRect(position.x, position.y, data.width, data.height);
      }
      
      if (element.style.stroke) {
        ctx.strokeRect(position.x, position.y, data.width, data.height);
      }
      
      clearShadow(ctx);
    } else {
      // Legacy styling for backward compatibility
      if (data.fillColor && data.fillColor !== 'transparent') {
        ctx.fillStyle = data.fillColor;
        ctx.fillRect(position.x, position.y, data.width, data.height);
      }

      if (data.strokeColor && (data.strokeWidth || 0) > 0) {
        ctx.strokeStyle = data.strokeColor;
        ctx.lineWidth = data.strokeWidth || 2;
        ctx.strokeRect(position.x, position.y, data.width, data.height);
      }
    }

    ctx.restore();
  }

  private renderCircle(element: ShapeElement) {
    const ctx = this.ctx;
    const { position, data } = element;
    const radius = Math.min(data.width, data.height) / 2;
    const centerX = position.x + data.width / 2;
    const centerY = position.y + data.height / 2;
    const bounds = { x: position.x, y: position.y, width: data.width, height: data.height };

    ctx.save();
    
    // Apply advanced styling if available, otherwise use legacy styling
    if (element.style) {
      applyAdvancedStyle(ctx, element.style, bounds);
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      
      if (element.style.fill) {
        ctx.fill();
      }
      
      if (element.style.stroke) {
        ctx.stroke();
      }
      
      clearShadow(ctx);
    } else {
      // Legacy styling for backward compatibility
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);

      if (data.fillColor && data.fillColor !== 'transparent') {
        ctx.fillStyle = data.fillColor;
        ctx.fill();
      }

      if (data.strokeColor && (data.strokeWidth || 0) > 0) {
        ctx.strokeStyle = data.strokeColor;
        ctx.lineWidth = data.strokeWidth || 2;
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  private renderConnector(element: ConnectorElement) {
    const ctx = this.ctx;
    const { data } = element;

    ctx.save();
    
    // Apply styling
    if (element.style?.stroke) {
      const bounds = {
        x: Math.min(data.startPoint.x, data.endPoint.x),
        y: Math.min(data.startPoint.y, data.endPoint.y),
        width: Math.abs(data.endPoint.x - data.startPoint.x),
        height: Math.abs(data.endPoint.y - data.startPoint.y),
      };
      applyAdvancedStyle(ctx, element.style, bounds);
    } else {
      // Legacy styling
      ctx.strokeStyle = data.strokeColor || '#ffffff';
      ctx.lineWidth = data.strokeWidth || 2;
    }
    
    ctx.beginPath();
    
    if (data.curveType === 'curved' && data.controlPoint1 && data.controlPoint2) {
      // Render cubic bezier curve
      ctx.moveTo(data.startPoint.x, data.startPoint.y);
      ctx.bezierCurveTo(
        data.controlPoint1.x, data.controlPoint1.y,
        data.controlPoint2.x, data.controlPoint2.y,
        data.endPoint.x, data.endPoint.y
      );
    } else if (data.curveType === 'auto') {
      // Auto-generate intelligent curves based on element positions
      const dx = data.endPoint.x - data.startPoint.x;
      const dy = data.endPoint.y - data.startPoint.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      // Determine connection direction for better curves
      const isHorizontal = Math.abs(dx) > Math.abs(dy);
      const curvature = Math.min(distance * 0.4, 80);
      
      let cp1x: number, cp1y: number, cp2x: number, cp2y: number;
      
      if (isHorizontal) {
        // Horizontal flow - curves bend vertically
        cp1x = data.startPoint.x + curvature * Math.sign(dx);
        cp1y = data.startPoint.y;
        cp2x = data.endPoint.x - curvature * Math.sign(dx);
        cp2y = data.endPoint.y;
      } else {
        // Vertical flow - curves bend horizontally  
        cp1x = data.startPoint.x;
        cp1y = data.startPoint.y + curvature * Math.sign(dy);
        cp2x = data.endPoint.x;
        cp2y = data.endPoint.y - curvature * Math.sign(dy);
      }
      
      ctx.moveTo(data.startPoint.x, data.startPoint.y);
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, data.endPoint.x, data.endPoint.y);
    } else {
      // Render straight line
      ctx.moveTo(data.startPoint.x, data.startPoint.y);
      ctx.lineTo(data.endPoint.x, data.endPoint.y);
    }
    
    ctx.stroke();

    // Draw arrow head at end point
    this.drawArrowHead(data.startPoint, data.endPoint, data.curveType);

    ctx.restore();
  }

  private drawArrowHead(startPoint: Point, endPoint: Point, curveType: string) {
    const ctx = this.ctx;
    let angle: number;
    
    if (curveType === 'straight') {
      // For straight lines, calculate angle directly
      angle = Math.atan2(endPoint.y - startPoint.y, endPoint.x - startPoint.x);
    } else {
      // For curves, estimate the tangent at the end point
      // This is a simplified approach - could be improved with actual curve derivatives
      const dx = endPoint.x - startPoint.x;
      angle = Math.atan2(endPoint.y - startPoint.y, dx);
    }
    
    const headSize = 10;
    
    ctx.beginPath();
    ctx.moveTo(endPoint.x, endPoint.y);
    ctx.lineTo(
      endPoint.x - headSize * Math.cos(angle - Math.PI / 6),
      endPoint.y - headSize * Math.sin(angle - Math.PI / 6)
    );
    ctx.moveTo(endPoint.x, endPoint.y);
    ctx.lineTo(
      endPoint.x - headSize * Math.cos(angle + Math.PI / 6),
      endPoint.y - headSize * Math.sin(angle + Math.PI / 6)
    );
    ctx.stroke();

    ctx.restore();
  }

  private renderSketch(element: SketchElement) {
    const ctx = this.ctx;
    const { data } = element;

    if (data.points.length < 2) return;

    ctx.save();
    
    // Apply styling
    if (element.style?.stroke) {
      const xs = data.points.map(p => p.x);
      const ys = data.points.map(p => p.y);
      const bounds = {
        x: Math.min(...xs),
        y: Math.min(...ys),
        width: Math.max(...xs) - Math.min(...xs),
        height: Math.max(...ys) - Math.min(...ys),
      };
      applyAdvancedStyle(ctx, element.style, bounds);
    } else {
      // Legacy styling
      ctx.strokeStyle = data.strokeColor || '#ffffff';
      ctx.lineWidth = data.strokeWidth || 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }

    ctx.beginPath();
    ctx.moveTo(data.points[0].x, data.points[0].y);

    for (let i = 1; i < data.points.length; i++) {
      ctx.lineTo(data.points[i].x, data.points[i].y);
    }

    ctx.stroke();
    ctx.restore();
  }

  private renderSelection(element: CanvasElement) {
    const ctx = this.ctx;

    ctx.save();
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);

    // Calculate bounds based on element type
    let bounds = { x: 0, y: 0, width: 0, height: 0 };

    switch (element.type) {
      case 'text': {
        const textEl = element as TextElement;
        bounds = {
          x: textEl.position.x - 5,
          y: textEl.position.y - 5,
          width: textEl.data.width + 10,
          height: textEl.data.height + 10,
        };
        break;
      }
      case 'rectangle':
      case 'circle': {
        const shapeEl = element as ShapeElement;
        bounds = {
          x: shapeEl.position.x - 5,
          y: shapeEl.position.y - 5,
          width: shapeEl.data.width + 10,
          height: shapeEl.data.height + 10,
        };
        break;
      }
      case 'sketch': {
        // For sketch elements, we need to calculate bounds from points
        const sketchEl = element as SketchElement;
        // Simple bounds calculation - could be improved
        bounds = { x: sketchEl.position.x - 5, y: sketchEl.position.y - 5, width: 50, height: 50 };
        break;
      }
    }

    // Draw selection border
    ctx.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);
    
    // Draw resize handles (only for text, rectangle, and circle elements)
    if (element.type === 'text' || element.type === 'rectangle' || element.type === 'circle') {
      this.renderResizeHandles(bounds);
    }
    
    ctx.restore();
  }

  private renderResizeHandles(bounds: { x: number; y: number; width: number; height: number }) {
    const ctx = this.ctx;
    const handleSize = 8;
    const halfHandle = handleSize / 2;

    ctx.save();
    ctx.fillStyle = '#60a5fa';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);

    // Corner handles
    const handles = [
      { x: bounds.x - halfHandle, y: bounds.y - halfHandle }, // Top-left
      { x: bounds.x + bounds.width - halfHandle, y: bounds.y - halfHandle }, // Top-right
      { x: bounds.x + bounds.width - halfHandle, y: bounds.y + bounds.height - halfHandle }, // Bottom-right
      { x: bounds.x - halfHandle, y: bounds.y + bounds.height - halfHandle }, // Bottom-left
      // Edge handles
      { x: bounds.x + bounds.width / 2 - halfHandle, y: bounds.y - halfHandle }, // Top-center
      { x: bounds.x + bounds.width - halfHandle, y: bounds.y + bounds.height / 2 - halfHandle }, // Right-center
      { x: bounds.x + bounds.width / 2 - halfHandle, y: bounds.y + bounds.height - halfHandle }, // Bottom-center
      { x: bounds.x - halfHandle, y: bounds.y + bounds.height / 2 - halfHandle }, // Left-center
    ];

    handles.forEach(handle => {
      ctx.fillRect(handle.x, handle.y, handleSize, handleSize);
      ctx.strokeRect(handle.x, handle.y, handleSize, handleSize);
    });

    ctx.restore();
  }

  renderSelectionBox(selectionBox: { startPoint: Point; endPoint: Point }, viewport: ViewportState) {
    const ctx = this.ctx;
    
    // Convert canvas coordinates to screen coordinates
    const startScreen = {
      x: selectionBox.startPoint.x * viewport.zoom + viewport.x,
      y: selectionBox.startPoint.y * viewport.zoom + viewport.y,
    };
    
    const endScreen = {
      x: selectionBox.endPoint.x * viewport.zoom + viewport.x,
      y: selectionBox.endPoint.y * viewport.zoom + viewport.y,
    };

    const x = Math.min(startScreen.x, endScreen.x);
    const y = Math.min(startScreen.y, endScreen.y);
    const width = Math.abs(endScreen.x - startScreen.x);
    const height = Math.abs(endScreen.y - startScreen.y);

    ctx.save();
    
    // Selection box background
    ctx.fillStyle = 'rgba(96, 165, 250, 0.1)';
    ctx.fillRect(x, y, width, height);
    
    // Selection box border
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(x, y, width, height);
    
    ctx.restore();
  }
}