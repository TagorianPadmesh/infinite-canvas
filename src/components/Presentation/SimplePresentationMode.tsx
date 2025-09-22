/**
 * Simple Presentation Mode Component - Fixed and Working
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  Maximize,
  X
} from 'lucide-react';
import { CanvasElement, TextElement, ShapeElement } from '../../types/canvas';

interface SimplePresentationModeProps {
  isOpen: boolean;
  onClose: () => void;
  elements: CanvasElement[];
}

export const SimplePresentationMode: React.FC<SimplePresentationModeProps> = ({
  isOpen,
  onClose,
  elements
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [slides, setSlides] = useState<CanvasElement[][]>([]);

  // Generate slides from elements (group by proximity or manually)
  useEffect(() => {
    if (elements.length === 0) {
      setSlides([]);
      return;
    }

    // Simple slide generation: group elements by Y position ranges
    const slideHeight = 600;
    const sortedElements = [...elements].sort((a, b) => a.position.y - b.position.y);
    
    const generatedSlides: CanvasElement[][] = [];
    let currentSlideElements: CanvasElement[] = [];
    let currentSlideY = -Infinity;

    sortedElements.forEach(element => {
      // If element is far below current slide, start new slide
      if (element.position.y > currentSlideY + slideHeight && currentSlideElements.length > 0) {
        generatedSlides.push([...currentSlideElements]);
        currentSlideElements = [];
        currentSlideY = element.position.y;
      }
      
      currentSlideElements.push(element);
      
      if (currentSlideY === -Infinity) {
        currentSlideY = element.position.y;
      }
    });

    if (currentSlideElements.length > 0) {
      generatedSlides.push(currentSlideElements);
    }

    // If no logical slides found, put all elements in one slide
    if (generatedSlides.length === 0 && elements.length > 0) {
      generatedSlides.push(elements);
    }

    setSlides(generatedSlides);
    setCurrentSlide(0);
  }, [elements]);

  // Auto-advance slides when playing
  useEffect(() => {
    if (!isPlaying || slides.length === 0) return;

    const interval = setInterval(() => {
      setCurrentSlide(prev => {
        if (prev >= slides.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 3000); // 3 seconds per slide

    return () => clearInterval(interval);
  }, [isPlaying, slides.length]);

  const nextSlide = useCallback(() => {
    setCurrentSlide(prev => Math.min(prev + 1, slides.length - 1));
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide(prev => Math.max(prev - 1, 0));
  }, []);

  const togglePlayback = useCallback(() => {
    setIsPlaying(prev => !prev);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!isFullscreen) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
    setIsFullscreen(prev => !prev);
  }, [isFullscreen]);

  // Handle keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      switch (e.key) {
        case 'ArrowRight':
        case ' ':
          nextSlide();
          break;
        case 'ArrowLeft':
          prevSlide();
          break;
        case 'Escape':
          onClose();
          break;
        case 'F11':
          e.preventDefault();
          toggleFullscreen();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [isOpen, nextSlide, prevSlide, onClose, toggleFullscreen]);

  if (!isOpen) return null;

  const currentSlideElements = slides[currentSlide] || [];

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header Controls */}
      <div className="bg-gray-900 p-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-white text-lg font-semibold">
            Presentation Mode
          </h1>
          <div className="text-gray-400 text-sm">
            Slide {currentSlide + 1} of {slides.length}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Playback Controls */}
          <button
            onClick={prevSlide}
            disabled={currentSlide === 0}
            className="p-2 text-white hover:bg-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <button
            onClick={togglePlayback}
            className="p-2 text-white hover:bg-gray-700 rounded"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>
          
          <button
            onClick={nextSlide}
            disabled={currentSlide === slides.length - 1}
            className="p-2 text-white hover:bg-gray-700 rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          
          <div className="w-px h-6 bg-gray-600 mx-2"></div>
          
          <button
            onClick={toggleFullscreen}
            className="p-2 text-white hover:bg-gray-700 rounded"
          >
            <Maximize className="w-5 h-5" />
          </button>
          
          <button
            onClick={onClose}
            className="p-2 text-white hover:bg-gray-700 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Slide Area */}
      <div className="flex-1 bg-gray-100 relative overflow-hidden">
        {currentSlideElements.length > 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative bg-white rounded-lg shadow-xl p-8 max-w-4xl max-h-[80vh] overflow-hidden">
              {/* Render current slide elements */}
              <div className="relative">
                {currentSlideElements.map((element, index) => (
                  <div
                    key={element.id}
                    className="absolute transition-all duration-500"
                    style={{
                      left: (element.position.x - (currentSlideElements[0]?.position.x || 0)) + 'px',
                      top: (element.position.y - (currentSlideElements[0]?.position.y || 0)) + 'px',
                      animation: `slideIn 0.5s ease-out ${index * 0.1}s both`
                    }}
                  >
                    {element.type === 'text' && (
                      <div 
                        className="font-medium"
                        style={{
                          color: (element.data as any).color || (element.style?.stroke as any)?.color || '#000',
                          fontSize: (element.data as any).fontSize || 16,
                          fontFamily: 'Arial'
                        }}
                      >
                        {element.data.content as string}
                      </div>
                    )}
                    {element.type === 'rectangle' && (
                      <div
                        style={{
                          width: (element.data as any).width + 'px',
                          height: (element.data as any).height + 'px',
                          backgroundColor: (element.style?.fill as string) || (element.data as any).fillColor || '#f0f0f0',
                          border: `2px solid ${(element.style?.stroke as any)?.color || (element.data as any).strokeColor || '#000'}`,
                          borderRadius: '4px'
                        }}
                      />
                    )}
                    {element.type === 'circle' && (
                      <div
                        style={{
                          width: ((element.data as any).radius || (element.data as any).width || 50) + 'px',
                          height: ((element.data as any).radius || (element.data as any).height || 50) + 'px',
                          backgroundColor: (element.style?.fill as string) || (element.data as any).fillColor || '#f0f0f0',
                          border: `2px solid ${(element.style?.stroke as any)?.color || (element.data as any).strokeColor || '#000'}`,
                          borderRadius: '50%'
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <div className="text-6xl mb-4">📱</div>
              <div className="text-xl mb-2">No slides available</div>
              <div className="text-sm">Create some elements on the canvas to generate slides</div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Progress */}
      <div className="bg-gray-900 p-2">
        <div className="flex space-x-1">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`flex-1 h-2 rounded ${
                index === currentSlide ? 'bg-blue-500' : 'bg-gray-600 hover:bg-gray-500'
              }`}
            />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default SimplePresentationMode;