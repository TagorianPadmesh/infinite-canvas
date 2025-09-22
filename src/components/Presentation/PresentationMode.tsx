/**
 * Presentation Mode Component
 * Main component for slideshow presentation functionality
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  Square, 
  ChevronLeft, 
  ChevronRight, 
  SkipBack,
  SkipForward,
  Maximize,
  Minimize,
  Eye,
  EyeOff,
  Grid,
  Settings,
  Plus,
  Download,
  Upload,
  Wand2
} from 'lucide-react';
import { PresentationConfig, PresentationSlide } from '../../types/presentation';
import { CanvasElement } from '../../types/canvas';
import { User } from '../../types/collaboration';
import { PresentationControls } from './PresentationControls';
import { SlideEditor } from './SlideEditor';
import { PresentationSettings } from './PresentationSettings';

interface PresentationModeProps {
  isOpen: boolean;
  onClose: () => void;
  presentations: PresentationConfig[];
  currentPresentation: PresentationConfig | null;
  isInPresentationMode: boolean;
  currentSlide: PresentationSlide | null;
  elements: CanvasElement[];
  selectedElementIds: string[];
  currentUser: User;
  
  // Actions
  onCreatePresentation: (title: string) => PresentationConfig;
  onStartPresentation: (presentationId: string) => boolean;
  onStopPresentation: () => void;
  onPausePresentation: () => void;
  onResumePresentation: () => void;
  onNextSlide: () => void;
  onPreviousSlide: () => void;
  onGotoSlide: (slideIndex: number) => void;
  
  // Slide Management
  onAddSlide: (slide: Partial<PresentationSlide>) => void;
  onUpdateSlide: (slideId: string, updates: Partial<PresentationSlide>) => void;
  onDeleteSlide: (slideId: string) => void;
  onDuplicateSlide: (slideId: string) => void;
  onReorderSlides: (fromIndex: number, toIndex: number) => void;
  
  // Auto-generation
  onGenerateSlides: () => void;
  onCreateSlideFromCurrentView: () => void;
  onCreateSlideFromSelection: () => void;
  
  // Settings
  onUpdateSettings: (settings: Partial<PresentationConfig['settings']>) => void;
}

export const PresentationMode: React.FC<PresentationModeProps> = ({
  isOpen,
  onClose,
  presentations,
  currentPresentation,
  isInPresentationMode,
  currentSlide,
  elements,
  selectedElementIds,
  currentUser,
  onCreatePresentation,
  onStartPresentation,
  onStopPresentation,
  onPausePresentation,
  onResumePresentation,
  onNextSlide,
  onPreviousSlide,
  onGotoSlide,
  onAddSlide,
  onUpdateSlide,
  onDeleteSlide,
  onDuplicateSlide,
  onReorderSlides,
  onGenerateSlides,
  onCreateSlideFromCurrentView,
  onCreateSlideFromSelection,
  onUpdateSettings
}) => {
  const [activeTab, setActiveTab] = useState<'library' | 'editor' | 'settings'>('library');
  const [selectedPresentationId, setSelectedPresentationId] = useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newPresentationTitle, setNewPresentationTitle] = useState('');
  const [showSlideEditor, setShowSlideEditor] = useState(false);
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);

  // Auto-select current presentation
  useEffect(() => {
    if (currentPresentation && !selectedPresentationId) {
      setSelectedPresentationId(currentPresentation.id);
    }
  }, [currentPresentation, selectedPresentationId]);

  // Handle keyboard shortcuts
  useEffect(() => {
    if (!isInPresentationMode) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
        case ' ':
          e.preventDefault();
          onNextSlide();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          onPreviousSlide();
          break;
        case 'Escape':
          e.preventDefault();
          onStopPresentation();
          break;
        case 'p':
        case 'P':
          e.preventDefault();
          if (e.ctrlKey || e.metaKey) {
            onPausePresentation();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isInPresentationMode, onNextSlide, onPreviousSlide, onStopPresentation, onPausePresentation]);

  const handleCreatePresentation = useCallback(() => {
    if (!newPresentationTitle.trim()) return;
    
    const presentation = onCreatePresentation(newPresentationTitle.trim());
    setSelectedPresentationId(presentation.id);
    setNewPresentationTitle('');
    setIsCreatingNew(false);
    setActiveTab('editor');
  }, [newPresentationTitle, onCreatePresentation]);

  const handleEditSlide = useCallback((slideId: string) => {
    setEditingSlideId(slideId);
    setShowSlideEditor(true);
  }, []);

  const selectedPresentation = presentations.find(p => p.id === selectedPresentationId);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-7xl h-5/6 flex overflow-hidden">
        
        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Presentation Mode</h2>
              <p className="text-gray-600">Create and manage slideshow presentations</p>
            </div>
            <div className="flex items-center space-x-2">
              {/* Quick Actions */}
              <button
                onClick={onCreateSlideFromCurrentView}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Create slide from current view"
              >
                <Plus size={20} />
              </button>
              <button
                onClick={onGenerateSlides}
                disabled={elements.length === 0}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                title="Auto-generate slides"
              >
                <Wand2 size={20} />
              </button>
              <button
                onClick={onClose}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { key: 'library', label: 'Presentations', icon: Grid },
                { key: 'editor', label: 'Slide Editor', icon: Eye },
                { key: 'settings', label: 'Settings', icon: Settings }
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key as any)}
                    className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.key
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {activeTab === 'library' && (
              <div className="space-y-6">
                {/* Create New Presentation */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Create New Presentation</h3>
                  {isCreatingNew ? (
                    <div className="flex items-center space-x-3">
                      <input
                        type="text"
                        value={newPresentationTitle}
                        onChange={(e) => setNewPresentationTitle(e.target.value)}
                        placeholder="Enter presentation title..."
                        className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        autoFocus
                        onKeyPress={(e) => e.key === 'Enter' && handleCreatePresentation()}
                      />
                      <button
                        onClick={handleCreatePresentation}
                        disabled={!newPresentationTitle.trim()}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                      >
                        Create
                      </button>
                      <button
                        onClick={() => setIsCreatingNew(false)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setIsCreatingNew(true)}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Plus size={16} />
                      <span>New Presentation</span>
                    </button>
                  )}
                </div>

                {/* Presentations List */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Presentations</h3>
                  {presentations.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Grid size={48} className="mx-auto mb-4 opacity-50" />
                      <p>No presentations yet</p>
                      <p className="text-sm">Create your first presentation to get started</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {presentations.map(presentation => (
                        <div
                          key={presentation.id}
                          className={`bg-white border rounded-lg p-4 cursor-pointer transition-all ${
                            selectedPresentationId === presentation.id
                              ? 'border-blue-500 ring-2 ring-blue-200'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedPresentationId(presentation.id)}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <h4 className="font-medium text-gray-900">{presentation.title}</h4>
                            <span className="text-xs text-gray-500">
                              {presentation.slides.length} slides
                            </span>
                          </div>
                          
                          {presentation.description && (
                            <p className="text-sm text-gray-600 mb-3">{presentation.description}</p>
                          )}
                          
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">
                              {new Date(presentation.updatedAt).toLocaleDateString()}
                            </span>
                            
                            <div className="flex space-x-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onStartPresentation(presentation.id);
                                }}
                                className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors"
                                title="Start presentation"
                              >
                                <Play size={14} />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedPresentationId(presentation.id);
                                  setActiveTab('editor');
                                }}
                                className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                title="Edit presentation"
                              >
                                <Eye size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'editor' && selectedPresentation && (
              <SlideEditor
                presentation={selectedPresentation}
                onUpdateSlide={onUpdateSlide}
                onDeleteSlide={onDeleteSlide}
                onDuplicateSlide={onDuplicateSlide}
                onReorderSlides={onReorderSlides}
                onAddSlide={onAddSlide}
                onEditSlide={handleEditSlide}
                elements={elements}
                selectedElementIds={selectedElementIds}
                onCreateSlideFromSelection={onCreateSlideFromSelection}
              />
            )}

            {activeTab === 'settings' && selectedPresentation && (
              <PresentationSettings
                presentation={selectedPresentation}
                onUpdateSettings={onUpdateSettings}
              />
            )}
          </div>
        </div>

        {/* Presentation Controls Sidebar */}
        {isInPresentationMode && currentPresentation && (
          <div className="w-80 border-l border-gray-200 bg-gray-50">
            <PresentationControls
              presentation={currentPresentation}
              currentSlide={currentSlide}
              isPlaying={!isInPresentationMode}
              onPlay={() => onStartPresentation(currentPresentation.id)}
              onPause={onPausePresentation}
              onStop={onStopPresentation}
              onNextSlide={onNextSlide}
              onPreviousSlide={onPreviousSlide}
              onGotoSlide={onGotoSlide}
            />
          </div>
        )}
      </div>

      {/* Slide Editor Modal */}
      {showSlideEditor && editingSlideId && selectedPresentation && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-60">
          <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold">Edit Slide</h3>
              <button
                onClick={() => setShowSlideEditor(false)}
                className="p-2 text-gray-500 hover:text-gray-700 rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              {/* Slide editing interface would go here */}
              <p className="text-gray-600">Slide editor interface will be implemented here</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};