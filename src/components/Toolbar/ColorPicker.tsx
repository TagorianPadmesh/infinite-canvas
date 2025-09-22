import React, { useState } from 'react';
import { Palette } from 'lucide-react';

interface ColorPickerProps {
  currentColor: string;
  onColorChange: (color: string) => void;
}

// Organized color palette with better variety
const colorCategories = {
  basic: [
    '#ffffff', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b', '#475569', '#334155', '#1e293b', '#000000'
  ],
  reds: [
    '#fef2f2', '#fee2e2', '#fecaca', '#fca5a5', '#f87171', '#ef4444', '#dc2626', '#b91c1c', '#991b1b', '#7f1d1d'
  ],
  oranges: [
    '#fff7ed', '#ffedd5', '#fed7aa', '#fdba74', '#fb923c', '#f97316', '#ea580c', '#c2410c', '#9a3412', '#7c2d12'
  ],
  yellows: [
    '#fefce8', '#fef3c7', '#fde68a', '#fcd34d', '#fbbf24', '#f59e0b', '#d97706', '#b45309', '#92400e', '#78350f'
  ],
  greens: [
    '#f0fdf4', '#dcfce7', '#bbf7d0', '#86efac', '#4ade80', '#22c55e', '#16a34a', '#15803d', '#166534', '#14532d'
  ],
  teals: [
    '#f0fdfa', '#ccfbf1', '#99f6e4', '#5eead4', '#2dd4bf', '#14b8a6', '#0f766e', '#115e59', '#134e4a', '#042f2e'
  ],
  blues: [
    '#eff6ff', '#dbeafe', '#bfdbfe', '#93c5fd', '#60a5fa', '#3b82f6', '#2563eb', '#1d4ed8', '#1e40af', '#1e3a8a'
  ],
  indigos: [
    '#eef2ff', '#e0e7ff', '#c7d2fe', '#a5b4fc', '#818cf8', '#6366f1', '#4f46e5', '#4338ca', '#3730a3', '#312e81'
  ],
  purples: [
    '#faf5ff', '#f3e8ff', '#e9d5ff', '#d8b4fe', '#c084fc', '#a855f7', '#9333ea', '#7c3aed', '#6d28d9', '#5b21b6'
  ],
  pinks: [
    '#fdf2f8', '#fce7f3', '#fbcfe8', '#f9a8d4', '#f472b6', '#ec4899', '#db2777', '#be185d', '#9d174d', '#831843'
  ]
};

export const ColorPicker: React.FC<ColorPickerProps> = ({ currentColor, onColorChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'palette' | 'custom'>('palette');
  const [recentColors, setRecentColors] = useState<string[]>([]);

  const handleColorChange = (color: string) => {
    onColorChange(color);
    setIsOpen(false);
    
    // Add to recent colors if not already present
    setRecentColors(prev => {
      const filtered = prev.filter(c => c !== color);
      return [color, ...filtered].slice(0, 8); // Keep last 8 colors
    });
  };

  // Close on Escape key
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex flex-col items-center gap-2 px-4 py-3 bg-gray-900/90 hover:bg-gray-800/90 
                   text-white/80 hover:text-white rounded-xl border border-white/20 
                   transition-all duration-200 min-w-16 shadow-lg hover:shadow-xl"
        title="Choose Color"
        aria-label="Open color picker"
      >
        <Palette size={20} />
        <div 
          className="w-6 h-6 rounded-lg border-2 border-white/30 shadow-sm"
          style={{ backgroundColor: currentColor }}
        />
        <span className="text-xs font-medium">Colors</span>
      </button>

      {isOpen && (
        <div 
          className="absolute top-0 right-full mr-3 bg-gray-900/95 backdrop-blur-lg 
                     rounded-lg border border-white/20 shadow-xl p-4 z-50 min-w-80 max-w-96"
          onKeyDown={handleKeyDown}
          tabIndex={-1}
        >
          <div className="text-white/70 text-xs font-medium uppercase tracking-wider mb-3">
            Choose Color
          </div>
          
          {/* Tab Navigation */}
          <div className="flex gap-1 mb-4 bg-gray-800/50 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('palette')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${
                activeTab === 'palette' 
                  ? 'bg-gray-700/80 text-white' 
                  : 'text-white/60 hover:text-white/80'
              }`}
            >
              Palette
            </button>
            <button
              onClick={() => setActiveTab('custom')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-all ${
                activeTab === 'custom' 
                  ? 'bg-gray-700/80 text-white' 
                  : 'text-white/60 hover:text-white/80'
              }`}
            >
              Custom
            </button>
          </div>

          {activeTab === 'palette' && (
            <div className="space-y-3">
              {/* Recent Colors */}
              {recentColors.length > 0 && (
                <div>
                  <div className="text-white/50 text-xs font-medium mb-1.5">
                    Recent
                  </div>
                  <div className="grid grid-cols-8 gap-1">
                    {recentColors.map((color, index) => (
                      <button
                        key={`${color}-${index}`}
                        onClick={() => handleColorChange(color)}
                        className={`w-6 h-6 rounded border-2 transition-all duration-200 hover:scale-110 hover:z-10 relative
                          ${currentColor === color ? 'border-white/80 ring-2 ring-white/40' : 'border-white/20 hover:border-white/40'}`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              )}
              
              {/* Color Categories */}
              {Object.entries(colorCategories).map(([categoryName, colors]) => (
                <div key={categoryName}>
                  <div className="text-white/50 text-xs font-medium capitalize mb-1.5">
                    {categoryName}
                  </div>
                  <div className="grid grid-cols-10 gap-1">
                    {colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => handleColorChange(color)}
                        className={`w-6 h-6 rounded border-2 transition-all duration-200 hover:scale-110 hover:z-10 relative
                          ${currentColor === color ? 'border-white/80 ring-2 ring-white/40' : 'border-white/20 hover:border-white/40'}`}
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'custom' && (
            <div className="space-y-4">
              <div>
                <label className="block text-white/70 text-xs mb-2">Custom Color</label>
                <input
                  type="color"
                  value={currentColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="w-full h-10 rounded border border-white/20 bg-transparent cursor-pointer"
                />
              </div>
              
              <div>
                <label className="block text-white/70 text-xs mb-2">Hex Code</label>
                <input
                  type="text"
                  value={currentColor}
                  onChange={(e) => {
                    const color = e.target.value;
                    if (/^#[0-9A-F]{6}$/i.test(color) || color === '') {
                      onColorChange(color);
                    }
                  }}
                  onBlur={(e) => {
                    const color = e.target.value;
                    if (/^#[0-9A-F]{6}$/i.test(color)) {
                      handleColorChange(color);
                    }
                  }}
                  placeholder="#000000"
                  className="w-full px-3 py-2 bg-gray-800/50 border border-white/20 rounded 
                           text-white text-sm focus:outline-none focus:border-white/40"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};