/**
 * Presentation Overlay Component
 * Fullscreen presentation view with overlay controls
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  Square, 
  ChevronLeft, 
  ChevronRight, 
  Volume2,
  VolumeX,
  Settings,
  Eye,
  EyeOff,
  Grid,
  Clock,
  X
} from 'lucide-react';
import { PresentationConfig, PresentationSlide } from '../../types/presentation';
import { CanvasElement, ViewportState } from '../../types/canvas';

interface PresentationOverlayProps {
  isVisible: boolean;
  presentation: PresentationConfig;
  currentSlide: PresentationSlide | null;
  slideIndex: number;
  totalSlides: number;
  isPlaying: boolean;
  progress: number;
  elements: CanvasElement[];
  viewport: ViewportState;
  mousePosition?: { x: number; y: number };
  
  onClose: () => void;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onNextSlide: () => void;
  onPreviousSlide: () => void;
  onGoToSlide: (index: number) => void;
  onToggleFullscreen: () => void;
  onToggleNotes: () => void;
  onToggleSettings: () => void;
  onMouseMove: (position: { x: number; y: number }) => void;
}

export const PresentationOverlay: React.FC<PresentationOverlayProps> = ({
  isVisible,
  presentation,
  currentSlide,
  slideIndex,
  totalSlides,
  isPlaying,
  progress,
  elements,
  viewport,
  mousePosition,
  onClose,
  onPlay,
  onPause,
  onStop,
  onNextSlide,
  onPreviousSlide,
  onGoToSlide,
  onToggleFullscreen,
  onToggleNotes,
  onToggleSettings,
  onMouseMove
}) => {
  const [showControls, setShowControls] = useState(true);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const [showNotes, setShowNotes] = useState(presentation.settings.showNotes);
  const [isMuted, setIsMuted] = useState(false);
  const [lastActivity, setLastActivity] = useState(Date.now());

  // Auto-hide controls after inactivity
  useEffect(() => {
    const timer = setTimeout(() => {
      if (Date.now() - lastActivity > 3000 && isPlaying) {
        setShowControls(false);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [lastActivity, isPlaying]);

  // Handle mouse movement
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const position = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
    
    onMouseMove(position);
    setLastActivity(Date.now());
    setShowControls(true);
  }, [onMouseMove]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case ' ':
        case 'Enter':
          e.preventDefault();
          if (isPlaying) {
            onPause();
          } else {
            onPlay();
          }
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          onPreviousSlide();
          break;
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          onNextSlide();
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
        case 'Home':
          e.preventDefault();
          onGoToSlide(0);
          break;
        case 'End':
          e.preventDefault();
          onGoToSlide(totalSlides - 1);
          break;
        case 'f':
        case 'F11':
          e.preventDefault();
          onToggleFullscreen();
          break;
        case 'n':
          e.preventDefault();
          setShowNotes(!showNotes);
          onToggleNotes();
          break;
        case 't':
          e.preventDefault();
          setShowThumbnails(!showThumbnails);
          break;
        case 'm':
          e.preventDefault();
          setIsMuted(!isMuted);
          break;
      }
    };

    if (isVisible) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isVisible, isPlaying, showNotes, showThumbnails, isMuted, totalSlides, onPlay, onPause, onNextSlide, onPreviousSlide, onGoToSlide, onClose, onToggleFullscreen, onToggleNotes]);

  if (!isVisible) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const estimatedDuration = presentation.slides.length * 30; // 30 seconds per slide
  const currentTime = (slideIndex / totalSlides) * estimatedDuration;

  return (
    <div 
      className="fixed inset-0 bg-black z-[9999] cursor-none"
      style={{ backgroundColor: presentation.settings.theme.background }}
      onMouseMove={handleMouseMove}
    >
      {/* Main Slide Content */}
      <div className="absolute inset-0 flex items-center justify-center">
        {currentSlide && (
          <div className="relative w-full h-full flex items-center justify-center p-8">
            {/* Slide Content */}
            <div 
              className="max-w-6xl max-h-full"
              style={{ color: presentation.settings.theme.foreground }}
            >
              <h1 className="text-6xl font-bold mb-8 text-center">
                {currentSlide.title}
              </h1>
              
              {currentSlide.description && (
                <p className="text-2xl text-center mb-12 opacity-80">
                  {currentSlide.description}
                </p>
              )}

              {/* Slide Elements Preview */}
              <div className="flex items-center justify-center">
                <div 
                  className="relative bg-white/5 rounded-lg p-4"
                  style={{ 
                    width: '800px', 
                    height: '450px',
                    transform: 'scale(0.8)'
                  }}
                >
                  {/* Simple visualization of slide elements */}
                  {currentSlide.focusElements.map((elementId: string) => {
                    const element = elements.find(e => e.id === elementId);
                    if (!element) return null;

                    const width = element.type === 'text' 
                      ? (element.data as Record<string, unknown>).width as number || 100
                      : (element.data as Record<string, unknown>).width as number || 50;
                    const height = element.type === 'text' 
                      ? (element.data as Record<string, unknown>).height as number || 30
                      : (element.data as Record<string, unknown>).height as number || 50;

                    return (
                      <div
                        key={elementId}
                        className="absolute border-2 border-white/20 rounded"
                        style={{
                          left: `${(element.position.x / viewport.zoom) * 0.5}px`,
                          top: `${(element.position.y / viewport.zoom) * 0.5}px`,
                          width: `${(width / viewport.zoom) * 0.5}px`,
                          height: `${(height / viewport.zoom) * 0.5}px`,
                          backgroundColor: element.type === 'text' ? 'transparent' : 'rgba(59, 130, 246, 0.3)',
                          borderColor: presentation.settings.theme.accent
                        }}
                      >
                        {element.type === 'text' && (
                          <span className="text-xs text-white/70 p-1">
                            {((element.data as Record<string, unknown>).content as string || (element.data as Record<string, unknown>).text as string || '')?.substring(0, 20)}...
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mouse Pointer */}
      {mousePosition && presentation.settings.mousePointer.visible && (
        <div
          className="absolute pointer-events-none z-50"
          style={{
            left: mousePosition.x,
            top: mousePosition.y,
            transform: 'translate(-50%, -50%)'
          }}
        >
          <div
            className="rounded-full"
            style={{
              width: presentation.settings.mousePointer.size,
              height: presentation.settings.mousePointer.size,
              backgroundColor: presentation.settings.mousePointer.color,
              opacity: 0.8
            }}
          />
        </div>
      )}

      {/* Progress Bar */}
      {presentation.settings.showProgress && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-black/30">
          <div 
            className="h-full transition-all duration-300"
            style={{ 
              width: `${progress}%`,
              backgroundColor: presentation.settings.theme.accent
            }}
          />
        </div>
      )}

      {/* Controls Overlay */}
      {showControls && (
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <div className="flex items-center space-x-4 bg-black/70 backdrop-blur-sm rounded-2xl px-6 py-4 border border-white/10">
            {/* Playback Controls */}
            <button
              onClick={isPlaying ? onPause : onPlay}
              className="p-3 text-white hover:text-blue-400 transition-colors"
            >
              {isPlaying ? <Pause size={24} /> : <Play size={24} />}
            </button>

            <button
              onClick={onStop}
              className="p-3 text-white hover:text-red-400 transition-colors"
            >
              <Square size={24} />
            </button>

            <div className="w-px h-8 bg-white/20" />

            {/* Navigation */}
            <button
              onClick={onPreviousSlide}
              disabled={slideIndex === 0}
              className="p-3 text-white hover:text-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={24} />
            </button>

            <span className="text-white font-mono text-sm px-3">
              {slideIndex + 1} / {totalSlides}
            </span>

            <button
              onClick={onNextSlide}
              disabled={slideIndex === totalSlides - 1}
              className="p-3 text-white hover:text-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight size={24} />
            </button>

            <div className="w-px h-8 bg-white/20" />

            {/* View Controls */}
            <button
              onClick={() => setShowThumbnails(!showThumbnails)}
              className={`p-3 transition-colors ${showThumbnails ? 'text-blue-400' : 'text-white hover:text-blue-400'}`}
            >
              <Grid size={20} />
            </button>

            <button
              onClick={() => {
                setShowNotes(!showNotes);
                onToggleNotes();
              }}
              className={`p-3 transition-colors ${showNotes ? 'text-blue-400' : 'text-white hover:text-blue-400'}`}
            >
              {showNotes ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>

            <button
              onClick={onToggleSettings}
              className="p-3 text-white hover:text-blue-400 transition-colors"
            >
              <Settings size={20} />
            </button>

            <div className="w-px h-8 bg-white/20" />

            {/* Audio Control */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`p-3 transition-colors ${isMuted ? 'text-red-400' : 'text-white hover:text-blue-400'}`}
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>

            {/* Time Display */}
            <div className="flex items-center text-white/70 text-sm">
              <Clock size={16} className="mr-2" />
              {formatTime(currentTime)} / {formatTime(estimatedDuration)}
            </div>

            <div className="w-px h-8 bg-white/20" />

            {/* Exit */}
            <button
              onClick={onClose}
              className="p-3 text-white hover:text-red-400 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Slide Thumbnails */}
      {showThumbnails && (
        <div className="absolute right-8 top-1/2 transform -translate-y-1/2">
          <div className="bg-black/70 backdrop-blur-sm rounded-lg p-4 max-h-96 overflow-y-auto">
            <div className="space-y-2">
              {presentation.slides.map((slide, index) => (
                <button
                  key={slide.id}
                  onClick={() => onGoToSlide(index)}
                  className={`block w-32 h-20 rounded border-2 transition-all ${
                    index === slideIndex
                      ? 'border-blue-400 bg-blue-400/20'
                      : 'border-white/20 hover:border-white/40 bg-white/5'
                  }`}
                >
                  <div className="p-2 text-xs text-white text-left">
                    <div className="font-medium truncate">{slide.title}</div>
                    <div className="text-white/50 text-[10px]">{index + 1}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Presenter Notes */}
      {showNotes && currentSlide?.notes && (
        <div className="absolute bottom-24 left-8 right-8">
          <div className="bg-black/70 backdrop-blur-sm rounded-lg p-4 max-h-32 overflow-y-auto">
            <h4 className="text-white font-medium mb-2">Presenter Notes</h4>
            <p className="text-white/80 text-sm">{currentSlide.notes}</p>
          </div>
        </div>
      )}

      {/* Help Overlay */}
      <div className="absolute top-8 right-8 text-white/50 text-xs">
        <div className="bg-black/50 rounded-lg p-3">
          <div>Space/Enter: Play/Pause</div>
          <div>Arrow Keys: Navigate</div>
          <div>Esc: Exit</div>
          <div>F/F11: Fullscreen</div>
          <div>N: Toggle Notes</div>
          <div>T: Toggle Thumbnails</div>
        </div>
      </div>
    </div>
  );
};