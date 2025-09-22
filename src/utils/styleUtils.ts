import { Gradient, Shadow, StrokeStyle, AdvancedStyle } from '../types/canvas';

export const createLinearGradient = (
  ctx: CanvasRenderingContext2D,
  gradient: Gradient,
  bounds: { x: number; y: number; width: number; height: number }
): CanvasGradient => {
  const angle = gradient.angle || 0;
  const radians = (angle * Math.PI) / 180;
  
  // Calculate start and end points based on angle
  const centerX = bounds.x + bounds.width / 2;
  const centerY = bounds.y + bounds.height / 2;
  const length = Math.sqrt(bounds.width * bounds.width + bounds.height * bounds.height) / 2;
  
  const startX = centerX - Math.cos(radians) * length;
  const startY = centerY - Math.sin(radians) * length;
  const endX = centerX + Math.cos(radians) * length;
  const endY = centerY + Math.sin(radians) * length;
  
  const canvasGradient = ctx.createLinearGradient(startX, startY, endX, endY);
  
  gradient.stops.forEach(stop => {
    canvasGradient.addColorStop(stop.offset, stop.color);
  });
  
  return canvasGradient;
};

export const createRadialGradient = (
  ctx: CanvasRenderingContext2D,
  gradient: Gradient,
  bounds: { x: number; y: number; width: number; height: number }
): CanvasGradient => {
  const centerX = gradient.center?.x || (bounds.x + bounds.width / 2);
  const centerY = gradient.center?.y || (bounds.y + bounds.height / 2);
  const radius = gradient.radius || Math.min(bounds.width, bounds.height) / 2;
  
  const canvasGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
  
  gradient.stops.forEach(stop => {
    canvasGradient.addColorStop(stop.offset, stop.color);
  });
  
  return canvasGradient;
};

export const applyFillStyle = (
  ctx: CanvasRenderingContext2D,
  fill: string | Gradient,
  bounds: { x: number; y: number; width: number; height: number }
): void => {
  if (typeof fill === 'string') {
    ctx.fillStyle = fill;
  } else {
    if (fill.type === 'linear') {
      ctx.fillStyle = createLinearGradient(ctx, fill, bounds);
    } else {
      ctx.fillStyle = createRadialGradient(ctx, fill, bounds);
    }
  }
};

export const applyStrokeStyle = (ctx: CanvasRenderingContext2D, stroke: StrokeStyle): void => {
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  
  if (stroke.dashArray) {
    ctx.setLineDash(stroke.dashArray);
  } else {
    ctx.setLineDash([]);
  }
  
  if (stroke.lineCap) {
    ctx.lineCap = stroke.lineCap;
  }
  
  if (stroke.lineJoin) {
    ctx.lineJoin = stroke.lineJoin;
  }
};

export const applyShadow = (ctx: CanvasRenderingContext2D, shadow: Shadow): void => {
  ctx.shadowColor = shadow.color;
  ctx.shadowBlur = shadow.blur;
  ctx.shadowOffsetX = shadow.offsetX;
  ctx.shadowOffsetY = shadow.offsetY;
};

export const clearShadow = (ctx: CanvasRenderingContext2D): void => {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
};

export const applyAdvancedStyle = (
  ctx: CanvasRenderingContext2D,
  style: AdvancedStyle,
  bounds: { x: number; y: number; width: number; height: number }
): void => {
  ctx.save();
  
  if (style.opacity !== undefined) {
    ctx.globalAlpha = style.opacity;
  }
  
  if (style.shadow) {
    applyShadow(ctx, style.shadow);
  }
  
  if (style.fill) {
    applyFillStyle(ctx, style.fill, bounds);
  }
  
  if (style.stroke) {
    applyStrokeStyle(ctx, style.stroke);
  }
};

export const getDefaultStyle = (): AdvancedStyle => ({
  fill: 'rgba(59, 130, 246, 0.2)',
  stroke: {
    color: '#ffffff',
    width: 2,
    lineCap: 'round',
    lineJoin: 'round',
  },
  opacity: 1,
});

// Predefined gradient presets
export const gradientPresets = {
  blueToTeal: {
    type: 'linear' as const,
    angle: 45,
    stops: [
      { offset: 0, color: '#3b82f6' },
      { offset: 1, color: '#06b6d4' },
    ],
  },
  purpleToIndigo: {
    type: 'linear' as const,
    angle: 135,
    stops: [
      { offset: 0, color: '#8b5cf6' },
      { offset: 1, color: '#6366f1' },
    ],
  },
  sunset: {
    type: 'linear' as const,
    angle: 90,
    stops: [
      { offset: 0, color: '#f59e0b' },
      { offset: 0.5, color: '#ef4444' },
      { offset: 1, color: '#dc2626' },
    ],
  },
  radialBlue: {
    type: 'radial' as const,
    stops: [
      { offset: 0, color: '#60a5fa' },
      { offset: 1, color: '#1e40af' },
    ],
  },
};

// Predefined shadow presets
export const shadowPresets = {
  subtle: {
    color: 'rgba(0, 0, 0, 0.1)',
    blur: 4,
    offsetX: 0,
    offsetY: 2,
  },
  medium: {
    color: 'rgba(0, 0, 0, 0.2)',
    blur: 8,
    offsetX: 0,
    offsetY: 4,
  },
  strong: {
    color: 'rgba(0, 0, 0, 0.3)',
    blur: 16,
    offsetX: 0,
    offsetY: 8,
  },
  glow: {
    color: 'rgba(59, 130, 246, 0.5)',
    blur: 12,
    offsetX: 0,
    offsetY: 0,
  },
};