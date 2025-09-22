import React, { useState } from 'react';
import { 
  Palette, 
  Sliders, 
  Type as TypeIcon, 
  Square,
  ChevronDown,
  ChevronUp,
  Zap,
  Droplets,
  Sun
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { gradientPresets, shadowPresets } from '../../utils/styleUtils';
import { Gradient, Shadow, AdvancedStyle } from '../../types/canvas';

interface PropertiesPanelProps {
  currentTool: string;
  strokeColor?: string;
  fillColor?: string;
  strokeWidth?: number;
  fontSize?: number;
  curveType?: 'straight' | 'auto' | 'curved';
  onStrokeColorChange?: (color: string) => void;
  onFillColorChange?: (color: string) => void;
  onStrokeWidthChange?: (width: number) => void;
  onFontSizeChange?: (size: number) => void;
  onCurveTypeChange?: (type: 'straight' | 'auto' | 'curved') => void;
  onStyleChange?: (style: AdvancedStyle) => void;
}

const ColorButton: React.FC<{ 
  color: string; 
  isActive?: boolean; 
  onClick: () => void;
  icon?: LucideIcon;
}> = ({ color, isActive, onClick, icon: Icon }) => (
  <button
    onClick={onClick}
    className={`
      w-8 h-8 rounded-lg border-2 flex items-center justify-center
      ${isActive ? 'border-white' : 'border-white/30'}
      hover:border-white/60 transition-colors
    `}
    style={{ backgroundColor: color }}
  >
    {Icon && <Icon size={16} className="text-white drop-shadow-md" />}
  </button>
);

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  currentTool,
  strokeColor = '#ffffff',
  fillColor = 'rgba(59, 130, 246, 0.2)',
  strokeWidth = 2,
  fontSize = 16,
  curveType = 'auto',
  onStrokeColorChange,
  onFillColorChange,
  onStrokeWidthChange,
  onFontSizeChange,
  onCurveTypeChange,
  onStyleChange,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const colors = [
    '#ffffff', '#000000', '#ff0000', '#00ff00', '#0000ff',
    '#ffff00', '#ff00ff', '#00ffff', '#ffa500', '#800080'
  ];

  const strokeWidths = [1, 2, 3, 5, 8, 12];
  const fontSizes = [12, 14, 16, 18, 24, 32, 48];

  if (!['text', 'rectangle', 'circle', 'sketch', 'connector'].includes(currentTool)) {
    return null;
  }

  return (
    <div className="fixed top-24 right-6 z-40">
      <div className="bg-gray-900/90 backdrop-blur-lg rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
        {/* Header */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full p-3 flex items-center justify-between text-white hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Sliders size={16} />
            <span className="text-sm font-medium">Properties</span>
          </div>
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {/* Content */}
        {isExpanded && (
          <div className="p-4 space-y-4 border-t border-white/10">
            {/* Stroke Color */}
            {(currentTool === 'sketch' || currentTool === 'rectangle' || currentTool === 'circle' || currentTool === 'connector') && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Palette size={16} className="text-white/70" />
                  <span className="text-sm text-white/70">Stroke Color</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <ColorButton
                      key={color}
                      color={color}
                      isActive={strokeColor === color}
                      onClick={() => onStrokeColorChange?.(color)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Fill Color */}
            {(currentTool === 'rectangle' || currentTool === 'circle') && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Square size={16} className="text-white/70" />
                  <span className="text-sm text-white/70">Fill Color</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <ColorButton
                    color="transparent"
                    isActive={fillColor === 'transparent'}
                    onClick={() => onFillColorChange?.('transparent')}
                    icon={TypeIcon}
                  />
                  {colors.map((color) => (
                    <ColorButton
                      key={`fill-${color}`}
                      color={color}
                      isActive={fillColor === color}
                      onClick={() => onFillColorChange?.(color)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Stroke Width */}
            {(currentTool === 'sketch' || currentTool === 'rectangle' || currentTool === 'circle' || currentTool === 'connector') && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm text-white/70">Stroke Width</span>
                </div>
                <div className="flex gap-2">
                  {strokeWidths.map((width) => (
                    <button
                      key={width}
                      onClick={() => onStrokeWidthChange?.(width)}
                      className={`
                        px-3 py-2 rounded-lg text-sm transition-colors
                        ${strokeWidth === width 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-white/10 text-white/70 hover:bg-white/20'
                        }
                      `}
                    >
                      {width}px
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Font Size */}
            {currentTool === 'text' && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <TypeIcon size={16} className="text-white/70" />
                  <span className="text-sm text-white/70">Font Size</span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {fontSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => onFontSizeChange?.(size)}
                      className={`
                        px-3 py-2 rounded-lg text-sm transition-colors
                        ${fontSize === size 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-white/10 text-white/70 hover:bg-white/20'
                        }
                      `}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Connector Curve Type */}
            {currentTool === 'connector' && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-white/70">
                    <path d="M3 12c0-9 9-9 9 0s9 9 9 0" stroke="currentColor" strokeWidth="2" fill="none"/>
                  </svg>
                  <span className="text-sm text-white/70">Curve Type</span>
                </div>
                <div className="flex gap-2">
                  {[
                    { value: 'straight', label: 'Straight' },
                    { value: 'auto', label: 'Auto' },
                    { value: 'curved', label: 'Custom' }
                  ].map((curve) => (
                    <button
                      key={curve.value}
                      onClick={() => onCurveTypeChange?.(curve.value as 'straight' | 'auto' | 'curved')}
                      className={`
                        px-3 py-2 rounded-lg text-sm transition-colors flex-1
                        ${curveType === curve.value 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-white/10 text-white/70 hover:bg-white/20'
                        }
                      `}
                    >
                      {curve.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Advanced Styling Section */}
            {(currentTool === 'rectangle' || currentTool === 'circle') && (
              <>
                {/* Gradient Presets */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Droplets size={16} className="text-white/70" />
                    <span className="text-sm text-white/70">Gradient Presets</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(gradientPresets).map(([name, gradient]) => (
                      <button
                        key={name}
                        onClick={() => onStyleChange?.({ fill: gradient })}
                        className="px-3 py-2 rounded-lg text-sm bg-white/10 text-white/70 hover:bg-white/20 transition-colors capitalize"
                      >
                        {name.replace(/([A-Z])/g, ' $1').trim()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Shadow Presets */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Sun size={16} className="text-white/70" />
                    <span className="text-sm text-white/70">Shadow Effects</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(shadowPresets).map(([name, shadow]) => (
                      <button
                        key={name}
                        onClick={() => onStyleChange?.({ shadow })}
                        className="px-3 py-2 rounded-lg text-sm bg-white/10 text-white/70 hover:bg-white/20 transition-colors capitalize"
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Combined Style Presets */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Zap size={16} className="text-white/70" />
                    <span className="text-sm text-white/70">Style Combos</span>
                  </div>
                  <div className="space-y-2">
                    <button
                      onClick={() => onStyleChange?.({
                        fill: gradientPresets.blueToTeal,
                        shadow: shadowPresets.medium,
                        stroke: { color: '#ffffff', width: 2, lineCap: 'round' }
                      })}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-gradient-to-r from-blue-500 to-teal-500 text-white hover:from-blue-600 hover:to-teal-600 transition-all"
                    >
                      Modern Blue
                    </button>
                    <button
                      onClick={() => onStyleChange?.({
                        fill: gradientPresets.sunset,
                        shadow: shadowPresets.strong,
                        stroke: { color: '#dc2626', width: 3, lineCap: 'round' }
                      })}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-gradient-to-r from-yellow-500 via-red-500 to-red-600 text-white hover:from-yellow-600 hover:via-red-600 hover:to-red-700 transition-all"
                    >
                      Fire Sunset
                    </button>
                    <button
                      onClick={() => onStyleChange?.({
                        fill: gradientPresets.radialBlue,
                        shadow: shadowPresets.glow,
                        stroke: { color: '#60a5fa', width: 2, lineCap: 'round' }
                      })}
                      className="w-full px-3 py-2 rounded-lg text-sm bg-blue-500 text-white hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/50"
                    >
                      Glowing Orb
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};