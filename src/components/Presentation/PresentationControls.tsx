/**
 * Presentation Controls Component
 * Controls for managing presentation playback and navigation
 */

import React from 'react';
import { 
  Play, 
  Pause, 
  Square, 
  ChevronLeft, 
  ChevronRight, 
  SkipBack,
  SkipForward,
  Clock,
  FileText
} from 'lucide-react';
import { PresentationConfig, PresentationSlide } from '../../types/presentation';

interface PresentationControlsProps {
  presentation: PresentationConfig;
  currentSlide: PresentationSlide | null;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onNextSlide: () => void;
  onPreviousSlide: () => void;
  onGotoSlide: (slideIndex: number) => void;
}

export const PresentationControls: React.FC<PresentationControlsProps> = ({
  presentation,
  currentSlide,
  isPlaying,
  onPlay,
  onPause,
  onStop,
  onNextSlide,
  onPreviousSlide,
  onGotoSlide
}) => {
  const currentSlideIndex = presentation.slides.findIndex(slide => slide?.id === currentSlide?.id) ?? 0;
  const progress = presentation.slides.length > 0 ? (currentSlideIndex + 1) / presentation.slides.length * 100 : 0;

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-1">{presentation.title}</h3>
        <p className="text-sm text-gray-600">
          Slide {currentSlideIndex + 1} of {presentation.slides.length}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-gray-500">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Main Controls */}
      <div className="flex items-center justify-center space-x-2">
        <button
          onClick={() => onGotoSlide(0)}
          disabled={currentSlideIndex === 0}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          title="First slide"
        >
          <SkipBack size={20} />
        </button>
        
        <button
          onClick={onPreviousSlide}
          disabled={currentSlideIndex === 0}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          title="Previous slide"
        >
          <ChevronLeft size={20} />
        </button>

        <button
          onClick={isPlaying ? onPause : onPlay}
          className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause size={24} /> : <Play size={24} />}
        </button>

        <button
          onClick={onNextSlide}
          disabled={currentSlideIndex === presentation.slides.length - 1}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          title="Next slide"
        >
          <ChevronRight size={20} />
        </button>

        <button
          onClick={() => onGotoSlide(presentation.slides.length - 1)}
          disabled={currentSlideIndex === presentation.slides.length - 1}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          title="Last slide"
        >
          <SkipForward size={20} />
        </button>
      </div>

      {/* Stop Button */}
      <div className="text-center">
        <button
          onClick={onStop}
          className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
        >
          <Square size={16} className="inline mr-2" />
          Stop Presentation
        </button>
      </div>

      {/* Current Slide Info */}
      {currentSlide && (
        <div className="border-t pt-4 space-y-3">
          <div>
            <h4 className="font-medium text-gray-900 mb-1">{currentSlide.title}</h4>
            {currentSlide.description && (
              <p className="text-sm text-gray-600">{currentSlide.description}</p>
            )}
          </div>

          {/* Slide Duration */}
          {currentSlide.duration && (
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Clock size={14} />
              <span>{currentSlide.duration / 1000}s duration</span>
            </div>
          )}

          {/* Presenter Notes */}
          {currentSlide.notes && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div className="flex items-center space-x-2 mb-2">
                <FileText size={14} className="text-yellow-600" />
                <span className="text-sm font-medium text-yellow-800">Notes</span>
              </div>
              <p className="text-sm text-yellow-700">{currentSlide.notes}</p>
            </div>
          )}
        </div>
      )}

      {/* Slide Thumbnails */}
      <div className="border-t pt-4">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Slides</h4>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {presentation.slides.map((slide, index) => (
            <button
              key={slide.id}
              onClick={() => onGotoSlide(index)}
              className={`w-full text-left p-2 rounded-lg transition-colors ${
                index === currentSlideIndex
                  ? 'bg-blue-100 border border-blue-300'
                  : 'bg-gray-50 hover:bg-gray-100 border border-transparent'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-6 rounded border-2 flex items-center justify-center text-xs font-medium ${
                  index === currentSlideIndex 
                    ? 'border-blue-500 bg-blue-500 text-white' 
                    : 'border-gray-300 bg-white text-gray-600'
                }`}>
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${
                    index === currentSlideIndex ? 'text-blue-900' : 'text-gray-900'
                  }`}>
                    {slide.title}
                  </p>
                  {slide.description && (
                    <p className={`text-xs truncate ${
                      index === currentSlideIndex ? 'text-blue-700' : 'text-gray-500'
                    }`}>
                      {slide.description}
                    </p>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};