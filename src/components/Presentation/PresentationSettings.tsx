/**
 * Presentation Settings Component
 * Interface for configuring presentation settings
 */

import React from 'react';
import { 
  Settings, 
  Palette, 
  Mouse, 
  Clock, 
  Monitor
} from 'lucide-react';
import { PresentationConfig } from '../../types/presentation';

interface PresentationSettingsProps {
  presentation: PresentationConfig;
  onUpdateSettings: (settings: Partial<PresentationConfig['settings']>) => void;
}

export const PresentationSettings: React.FC<PresentationSettingsProps> = ({
  presentation,
  onUpdateSettings
}) => {
  const settings = presentation.settings;

  const handleSettingChange = (key: string, value: boolean | number | string) => {
    onUpdateSettings({ [key]: value });
  };

  const handleNestedSettingChange = (parent: string, key: string, value: boolean | number | string) => {
    const parentSettings = settings[parent as keyof typeof settings] as Record<string, boolean | number | string>;
    onUpdateSettings({
      [parent]: {
        ...parentSettings,
        [key]: value
      }
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Presentation Settings</h3>
        <p className="text-gray-600">Configure how your presentation behaves and looks</p>
      </div>

      {/* Playback Settings */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Clock className="text-blue-600" size={20} />
          <h4 className="text-lg font-semibold text-gray-900">Playback</h4>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Auto-advance slides</label>
              <p className="text-sm text-gray-500">Automatically move to the next slide after the duration</p>
            </div>
            <input
              type="checkbox"
              checked={settings.autoAdvance}
              onChange={(e) => handleSettingChange('autoAdvance', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Loop presentation</label>
              <p className="text-sm text-gray-500">Return to first slide after the last slide</p>
            </div>
            <input
              type="checkbox"
              checked={settings.loopPresentation}
              onChange={(e) => handleSettingChange('loopPresentation', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Show progress bar</label>
              <p className="text-sm text-gray-500">Display presentation progress</p>
            </div>
            <input
              type="checkbox"
              checked={settings.showProgress}
              onChange={(e) => handleSettingChange('showProgress', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>
        </div>
      </div>

      {/* Display Settings */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Monitor className="text-green-600" size={20} />
          <h4 className="text-lg font-semibold text-gray-900">Display</h4>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Show presenter notes</label>
              <p className="text-sm text-gray-500">Display notes during presentation</p>
            </div>
            <input
              type="checkbox"
              checked={settings.showNotes}
              onChange={(e) => handleSettingChange('showNotes', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Show controls</label>
              <p className="text-sm text-gray-500">Display navigation controls</p>
            </div>
            <input
              type="checkbox"
              checked={settings.showControls}
              onChange={(e) => handleSettingChange('showControls', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Enable remote control</label>
              <p className="text-sm text-gray-500">Allow remote control from other devices</p>
            </div>
            <input
              type="checkbox"
              checked={settings.enableRemoteControl}
              onChange={(e) => handleSettingChange('enableRemoteControl', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>
        </div>
      </div>

      {/* Theme Settings */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Palette className="text-purple-600" size={20} />
          <h4 className="text-lg font-semibold text-gray-900">Theme</h4>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Background Color</label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={settings.theme.background}
                onChange={(e) => handleNestedSettingChange('theme', 'background', e.target.value)}
                className="w-12 h-8 border border-gray-300 rounded cursor-pointer"
              />
              <input
                type="text"
                value={settings.theme.background}
                onChange={(e) => handleNestedSettingChange('theme', 'background', e.target.value)}
                className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Text Color</label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={settings.theme.foreground}
                onChange={(e) => handleNestedSettingChange('theme', 'foreground', e.target.value)}
                className="w-12 h-8 border border-gray-300 rounded cursor-pointer"
              />
              <input
                type="text"
                value={settings.theme.foreground}
                onChange={(e) => handleNestedSettingChange('theme', 'foreground', e.target.value)}
                className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Accent Color</label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={settings.theme.accent}
                onChange={(e) => handleNestedSettingChange('theme', 'accent', e.target.value)}
                className="w-12 h-8 border border-gray-300 rounded cursor-pointer"
              />
              <input
                type="text"
                value={settings.theme.accent}
                onChange={(e) => handleNestedSettingChange('theme', 'accent', e.target.value)}
                className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dim Opacity ({Math.round(settings.theme.dimOpacity * 100)}%)
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.theme.dimOpacity}
              onChange={(e) => handleNestedSettingChange('theme', 'dimOpacity', parseFloat(e.target.value))}
              className="w-full"
            />
            <p className="text-sm text-gray-500 mt-1">Opacity for non-focused elements</p>
          </div>
        </div>
      </div>

      {/* Mouse Pointer Settings */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Mouse className="text-orange-600" size={20} />
          <h4 className="text-lg font-semibold text-gray-900">Mouse Pointer</h4>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Show mouse pointer</label>
              <p className="text-sm text-gray-500">Display mouse cursor during presentation</p>
            </div>
            <input
              type="checkbox"
              checked={settings.mousePointer.visible}
              onChange={(e) => handleNestedSettingChange('mousePointer', 'visible', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
          </div>

          {settings.mousePointer.visible && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pointer Style</label>
                <select
                  value={settings.mousePointer.style}
                  onChange={(e) => handleNestedSettingChange('mousePointer', 'style', e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="dot">Dot</option>
                  <option value="arrow">Arrow</option>
                  <option value="laser">Laser</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pointer Color</label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={settings.mousePointer.color}
                    onChange={(e) => handleNestedSettingChange('mousePointer', 'color', e.target.value)}
                    className="w-12 h-8 border border-gray-300 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.mousePointer.color}
                    onChange={(e) => handleNestedSettingChange('mousePointer', 'color', e.target.value)}
                    className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pointer Size ({settings.mousePointer.size}px)
                </label>
                <input
                  type="range"
                  min="4"
                  max="32"
                  step="2"
                  value={settings.mousePointer.size}
                  onChange={(e) => handleNestedSettingChange('mousePointer', 'size', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Export/Import Settings */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Settings className="text-gray-600" size={20} />
          <h4 className="text-lg font-semibold text-gray-900">Import/Export</h4>
        </div>
        
        <div className="flex space-x-3">
          <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            Export Settings
          </button>
          <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            Import Settings
          </button>
          <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            Reset to Defaults
          </button>
        </div>
      </div>
    </div>
  );
};