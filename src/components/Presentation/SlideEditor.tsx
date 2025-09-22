/**
 * Slide Editor Component
 * Interface for editing presentation slides
 */

import React, { useState } from 'react';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Copy, 
  GripVertical,
  Eye,
  Play,
  Settings
} from 'lucide-react';
import { PresentationConfig, PresentationSlide } from '../../types/presentation';
import { CanvasElement } from '../../types/canvas';

interface SlideEditorProps {
  presentation: PresentationConfig;
  onUpdateSlide: (slideId: string, updates: Partial<PresentationSlide>) => void;
  onDeleteSlide: (slideId: string) => void;
  onDuplicateSlide: (slideId: string) => void;
  onReorderSlides: (fromIndex: number, toIndex: number) => void;
  onAddSlide: (slide: Partial<PresentationSlide>) => void;
  onEditSlide: (slideId: string) => void;
  elements: CanvasElement[];
  selectedElementIds: string[];
  onCreateSlideFromSelection: () => void;
}

export const SlideEditor: React.FC<SlideEditorProps> = ({
  presentation,
  onUpdateSlide,
  onDeleteSlide,
  onDuplicateSlide,
  onReorderSlides,
  onAddSlide,
  onEditSlide,
  elements,
  selectedElementIds,
  onCreateSlideFromSelection
}) => {
  const [draggedSlideIndex, setDraggedSlideIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedSlideIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    if (draggedSlideIndex !== null && draggedSlideIndex !== dropIndex) {
      onReorderSlides(draggedSlideIndex, dropIndex);
    }
    
    setDraggedSlideIndex(null);
    setDragOverIndex(null);
  };

  const handleAddSlide = () => {
    onAddSlide({
      title: `Slide ${presentation.slides.length + 1}`,
      description: 'New slide'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">{presentation.title}</h3>
          <p className="text-gray-600">{presentation.slides.length} slides</p>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={onCreateSlideFromSelection}
            disabled={selectedElementIds.length === 0}
            className="px-4 py-2 border border-blue-300 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors disabled:opacity-50"
            title="Create slide from selected elements"
          >
            Selection to Slide
          </button>
          
          <button
            onClick={handleAddSlide}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} />
            <span>Add Slide</span>
          </button>
        </div>
      </div>

      {/* Slides Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {presentation.slides.map((slide, index) => (
          <div
            key={slide.id}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, index)}
            className={`bg-white border rounded-lg overflow-hidden transition-all ${
              dragOverIndex === index
                ? 'border-blue-500 ring-2 ring-blue-200'
                : 'border-gray-200 hover:border-gray-300'
            } ${
              draggedSlideIndex === index ? 'opacity-50' : ''
            }`}
          >
            {/* Slide Preview */}
            <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 relative">
              {/* Drag Handle */}
              <div className="absolute top-2 left-2 cursor-move text-gray-400 hover:text-gray-600">
                <GripVertical size={16} />
              </div>
              
              {/* Slide Number */}
              <div className="absolute top-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                {index + 1}
              </div>

              {/* Preview Content */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <h4 className="font-medium text-gray-700 mb-1">{slide.title}</h4>
                  {slide.description && (
                    <p className="text-xs text-gray-500">{slide.description}</p>
                  )}
                  {slide.focusElements.length > 0 && (
                    <p className="text-xs text-blue-600 mt-1">
                      {slide.focusElements.length} element{slide.focusElements.length > 1 ? 's' : ''} focused
                    </p>
                  )}
                </div>
              </div>

              {/* Transition Indicator */}
              {slide.transition.type !== 'none' && (
                <div className="absolute bottom-2 left-2 bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">
                  {slide.transition.type}
                </div>
              )}
            </div>

            {/* Slide Info */}
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    value={slide.title}
                    onChange={(e) => onUpdateSlide(slide.id, { title: e.target.value })}
                    className="w-full font-medium text-gray-900 bg-transparent border-none outline-none focus:bg-gray-50 rounded px-1 py-0.5"
                  />
                  <textarea
                    value={slide.description || ''}
                    onChange={(e) => onUpdateSlide(slide.id, { description: e.target.value })}
                    placeholder="Add description..."
                    className="w-full text-sm text-gray-600 bg-transparent border-none outline-none focus:bg-gray-50 rounded px-1 py-0.5 resize-none"
                    rows={2}
                  />
                </div>
              </div>

              {/* Slide Actions */}
              <div className="flex items-center justify-between">
                <div className="flex space-x-1">
                  <button
                    onClick={() => onEditSlide(slide.id)}
                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    title="Edit slide"
                  >
                    <Edit3 size={14} />
                  </button>
                  
                  <button
                    onClick={() => onDuplicateSlide(slide.id)}
                    className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
                    title="Duplicate slide"
                  >
                    <Copy size={14} />
                  </button>
                  
                  <button
                    onClick={() => onDeleteSlide(slide.id)}
                    disabled={presentation.slides.length <= 1}
                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                    title="Delete slide"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="flex space-x-1">
                  <button
                    className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                    title="Preview slide"
                  >
                    <Eye size={14} />
                  </button>
                  
                  <button
                    className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                    title="Slide settings"
                  >
                    <Settings size={14} />
                  </button>
                </div>
              </div>

              {/* Slide Stats */}
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>
                    {slide.focusElements.length} focused, {slide.highlightElements.length} highlighted
                  </span>
                  {slide.duration && (
                    <span>{slide.duration / 1000}s</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Add New Slide Card */}
        <div 
          onClick={handleAddSlide}
          className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg aspect-video cursor-pointer hover:border-gray-400 hover:bg-gray-100 transition-all flex items-center justify-center"
        >
          <div className="text-center">
            <Plus size={32} className="mx-auto text-gray-400 mb-2" />
            <p className="text-sm text-gray-600 font-medium">Add New Slide</p>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {presentation.slides.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-3">Bulk Actions</h4>
          <div className="flex space-x-3">
            <button className="px-3 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              Export Slides
            </button>
            <button className="px-3 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              Import Slides
            </button>
            <button className="px-3 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
              Reset All Transitions
            </button>
          </div>
        </div>
      )}
    </div>
  );
};