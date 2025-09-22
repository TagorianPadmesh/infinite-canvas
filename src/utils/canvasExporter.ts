import { CanvasElement, ViewportState } from '../types/canvas';
import { CanvasRenderer } from '../components/Canvas/CanvasRenderer';

export interface ExportOptions {
  format: 'png' | 'svg' | 'json';
  quality?: number;
  scale?: number;
  backgroundColor?: string;
  includeViewport?: boolean;
}

export class CanvasExporter {
  private elements: CanvasElement[];
  private viewport: ViewportState;

  constructor(elements: CanvasElement[], viewport: ViewportState) {
    this.elements = elements;
    this.viewport = viewport;
  }

  // Calculate bounds of all elements
  private calculateBounds() {
    if (this.elements.length === 0) {
      return { minX: 0, minY: 0, maxX: 800, maxY: 600 };
    }

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    this.elements.forEach(element => {
      const { position } = element;
      let width = 100;
      let height = 100;

      if (element.type === 'text' || element.type === 'rectangle' || element.type === 'circle') {
        const data = element.data as { width?: number; height?: number };
        width = data.width || 100;
        height = data.height || 100;
      }

      minX = Math.min(minX, position.x);
      minY = Math.min(minY, position.y);
      maxX = Math.max(maxX, position.x + width);
      maxY = Math.max(maxY, position.y + height);
    });

    // Add some padding
    const padding = 50;
    return {
      minX: minX - padding,
      minY: minY - padding,
      maxX: maxX + padding,
      maxY: maxY + padding,
    };
  }

  // Export as PNG
  exportAsPNG(options: ExportOptions = { format: 'png' }): Promise<Blob> {
    return new Promise((resolve) => {
      const bounds = this.calculateBounds();
      const width = bounds.maxX - bounds.minX;
      const height = bounds.maxY - bounds.minY;
      const scale = options.scale || 1;

      // Create offscreen canvas
      const canvas = document.createElement('canvas');
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d')!;

      // Scale context
      ctx.scale(scale, scale);

      // Set background
      if (options.backgroundColor) {
        ctx.fillStyle = options.backgroundColor;
        ctx.fillRect(0, 0, width, height);
      }

      // Translate to account for bounds
      ctx.translate(-bounds.minX, -bounds.minY);

      // Render elements
      const renderer = new CanvasRenderer(ctx);
      this.elements.forEach(element => {
        renderer.renderElement(element);
      });

      // Convert to blob
      canvas.toBlob((blob) => {
        resolve(blob!);
      }, 'image/png', options.quality || 1);
    });
  }

  // Export as SVG
  exportAsSVG(options: ExportOptions = { format: 'svg' }): string {
    const bounds = this.calculateBounds();
    const width = bounds.maxX - bounds.minX;
    const height = bounds.maxY - bounds.minY;

    let svg = `<svg width="${width}" height="${height}" viewBox="${bounds.minX} ${bounds.minY} ${width} ${height}" xmlns="http://www.w3.org/2000/svg">`;

    // Background
    if (options.backgroundColor) {
      svg += `<rect x="${bounds.minX}" y="${bounds.minY}" width="${width}" height="${height}" fill="${options.backgroundColor}"/>`;
    }

    // Convert elements to SVG
    this.elements.forEach(element => {
      svg += this.elementToSVG(element);
    });

    svg += '</svg>';
    return svg;
  }

  // Convert individual element to SVG
  private elementToSVG(element: CanvasElement): string {
    const { position } = element;

    switch (element.type) {
      case 'text': {
        const data = element.data as { content: string; fontSize: number; color: string };
        return `<text x="${position.x}" y="${position.y + data.fontSize}" font-size="${data.fontSize}" fill="${data.color}" font-family="Inter, sans-serif">${data.content}</text>`;
      }
      case 'rectangle': {
        const data = element.data as { width: number; height: number; fillColor: string; strokeColor: string; strokeWidth: number };
        return `<rect x="${position.x}" y="${position.y}" width="${data.width}" height="${data.height}" fill="${data.fillColor}" stroke="${data.strokeColor}" stroke-width="${data.strokeWidth}"/>`;
      }
      case 'circle': {
        const data = element.data as { width: number; height: number; fillColor: string; strokeColor: string; strokeWidth: number };
        const radius = Math.min(data.width, data.height) / 2;
        const centerX = position.x + data.width / 2;
        const centerY = position.y + data.height / 2;
        return `<circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="${data.fillColor}" stroke="${data.strokeColor}" stroke-width="${data.strokeWidth}"/>`;
      }
      case 'connector': {
        const data = element.data as { startPoint: { x: number; y: number }; endPoint: { x: number; y: number }; strokeColor: string; strokeWidth: number; curveType?: string };
        if (data.curveType === 'auto') {
          // Create curved path
          const dx = data.endPoint.x - data.startPoint.x;
          const dy = data.endPoint.y - data.startPoint.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const isHorizontal = Math.abs(dx) > Math.abs(dy);
          const curvature = Math.min(distance * 0.4, 80);
          
          let cp1x: number, cp1y: number, cp2x: number, cp2y: number;
          
          if (isHorizontal) {
            cp1x = data.startPoint.x + curvature * Math.sign(dx);
            cp1y = data.startPoint.y;
            cp2x = data.endPoint.x - curvature * Math.sign(dx);
            cp2y = data.endPoint.y;
          } else {
            cp1x = data.startPoint.x;
            cp1y = data.startPoint.y + curvature * Math.sign(dy);
            cp2x = data.endPoint.x;
            cp2y = data.endPoint.y - curvature * Math.sign(dy);
          }
          
          return `<path d="M ${data.startPoint.x} ${data.startPoint.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${data.endPoint.x} ${data.endPoint.y}" stroke="${data.strokeColor}" stroke-width="${data.strokeWidth}" fill="none"/>`;
        } else {
          return `<line x1="${data.startPoint.x}" y1="${data.startPoint.y}" x2="${data.endPoint.x}" y2="${data.endPoint.y}" stroke="${data.strokeColor}" stroke-width="${data.strokeWidth}"/>`;
        }
      }
      case 'sketch': {
        const data = element.data as { points: { x: number; y: number }[]; strokeColor: string; strokeWidth: number };
        if (data.points.length === 0) return '';
        
        let path = `M ${data.points[0].x} ${data.points[0].y}`;
        for (let i = 1; i < data.points.length; i++) {
          path += ` L ${data.points[i].x} ${data.points[i].y}`;
        }
        
        return `<path d="${path}" stroke="${data.strokeColor}" stroke-width="${data.strokeWidth}" fill="none"/>`;
      }
      default:
        return '';
    }
  }

  // Export as JSON
  exportAsJSON(options: ExportOptions = { format: 'json' }): string {
    const exportData = {
      elements: this.elements,
      viewport: options.includeViewport ? this.viewport : undefined,
      metadata: {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        elementCount: this.elements.length,
      },
    };

    return JSON.stringify(exportData, null, 2);
  }
}

// Utility function to download file
export function downloadFile(content: string | Blob, filename: string, mimeType: string) {
  const blob = typeof content === 'string' 
    ? new Blob([content], { type: mimeType })
    : content;
    
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}