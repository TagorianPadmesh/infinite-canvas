/**
 * Presentation Hook
 * React hook for managing presentation mode state and functionality
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { presentationService } from '../services/presentationService';
import {
  PresentationConfig,
  PresentationSlide,
  PresentationState,
  PresentationEvent,
  PresentationAnnotation
} from '../types/presentation';
import { CanvasElement, ViewportState } from '../types/canvas';
import { User } from '../types/collaboration';

interface UsePresentationProps {
  elements: CanvasElement[];
  viewport: ViewportState;
  currentUser: User;
  onViewportChange: (viewport: ViewportState) => void;
  onNotification?: (message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

interface UsePresentationReturn {
  // State
  presentations: PresentationConfig[];
  currentPresentation: PresentationConfig | null;
  presentationState: PresentationState;
  currentSlide: PresentationSlide | null;
  isInPresentationMode: boolean;
  
  // Actions
  createPresentation: (title: string) => PresentationConfig;
  startPresentation: (presentationId: string) => boolean;
  stopPresentation: () => void;
  pausePresentation: () => void;
  resumePresentation: () => void;
  nextSlide: () => void;
  previousSlide: () => void;
  gotoSlide: (slideIndex: number) => void;
  
  // Slide Management
  addSlide: (slide: Partial<PresentationSlide>) => void;
  updateSlide: (slideId: string, updates: Partial<PresentationSlide>) => void;
  deleteSlide: (slideId: string) => void;
  duplicateSlide: (slideId: string) => void;
  reorderSlides: (fromIndex: number, toIndex: number) => void;
  
  // Auto-generation
  generateSlidesFromElements: () => void;
  createSlideFromCurrentView: () => void;
  createSlideFromSelection: (selectedElementIds: string[]) => void;
  
  // Annotations
  addAnnotation: (annotation: Omit<PresentationAnnotation, 'id'>) => void;
  removeAnnotation: (annotationId: string) => void;
  clearAnnotations: () => void;
  
  // Presentation Controls
  toggleFullscreen: () => void;
  toggleNotes: () => void;
  toggleThumbnails: () => void;
  setMousePosition: (position: { x: number; y: number }) => void;
  
  // Settings
  updatePresentationSettings: (settings: Partial<PresentationConfig['settings']>) => void;
}

export const usePresentation = ({
  elements,
  viewport,
  currentUser,
  onViewportChange,
  onNotification
}: UsePresentationProps): UsePresentationReturn => {
  const [presentations, setPresentations] = useState<PresentationConfig[]>([]);
  const [currentPresentation, setCurrentPresentation] = useState<PresentationConfig | null>(null);
  const [presentationState, setPresentationState] = useState<PresentationState>({
    isActive: false,
    isPaused: false,
    currentSlideIndex: 0,
    isFullscreen: false,
    showNotes: false,
    showThumbnails: false,
    annotations: []
  });

  const containerRef = useRef<HTMLElement | null>(null);

  // Initialize presentations
  useEffect(() => {
    const allPresentations = presentationService.getAllPresentations();
    setPresentations(allPresentations);
  }, []);

  // Listen to presentation events
  useEffect(() => {
    const handlePresentationEvent = (event: PresentationEvent) => {
      console.log('Presentation event:', event);
      
      switch (event.type) {
        case 'start':
          setPresentationState(prev => ({ ...prev, isActive: true, isPaused: false }));
          onNotification?.('Presentation started', 'success');
          break;
        case 'stop':
          setPresentationState(prev => ({ 
            ...prev, 
            isActive: false, 
            isPaused: false,
            isFullscreen: false,
            currentSlideIndex: 0
          }));
          onNotification?.('Presentation stopped', 'info');
          break;
        case 'next-slide':
        case 'previous-slide':
        case 'goto-slide':
          if (event.data?.slideIndex !== undefined) {
            setPresentationState(prev => ({ ...prev, currentSlideIndex: event.data.slideIndex }));
          }
          break;
        case 'annotation-added':
          if (event.data) {
            setPresentationState(prev => ({
              ...prev,
              annotations: [...prev.annotations, event.data]
            }));
          }
          break;
        case 'annotation-removed':
          if (event.data?.annotationId) {
            setPresentationState(prev => ({
              ...prev,
              annotations: prev.annotations.filter(a => a.id !== event.data.annotationId)
            }));
          }
          break;
      }
    };

    presentationService.addEventListener(handlePresentationEvent);
    return () => presentationService.removeEventListener(handlePresentationEvent);
  }, [onNotification]);

  // Update viewport when slide changes
  useEffect(() => {
    if (currentPresentation && presentationState.isActive) {
      const currentSlide = currentPresentation.slides[presentationState.currentSlideIndex];
      if (currentSlide) {
        onViewportChange(currentSlide.viewport);
      }
    }
  }, [currentPresentation, presentationState.currentSlideIndex, presentationState.isActive, onViewportChange]);

  // Auto-advance functionality
  useEffect(() => {
    if (currentPresentation?.settings.autoAdvance && presentationState.isActive && !presentationState.isPaused) {
      presentationService.startAutoAdvance(presentationState, setPresentationState);
    }
  }, [currentPresentation, presentationState.isActive, presentationState.isPaused, presentationState.currentSlideIndex]);

  // Actions
  const createPresentation = useCallback((title: string): PresentationConfig => {
    const presentation = presentationService.createPresentation(title, elements, viewport, currentUser);
    setPresentations(prev => [...prev, presentation]);
    return presentation;
  }, [elements, viewport, currentUser]);

  const startPresentation = useCallback((presentationId: string): boolean => {
    const presentation = presentationService.getPresentation(presentationId);
    if (!presentation) return false;

    setCurrentPresentation(presentation);
    containerRef.current = document.body; // Use body as container
    
    return presentationService.startPresentation(presentationId, containerRef.current);
  }, []);

  const stopPresentation = useCallback(() => {
    presentationService.stopPresentation();
    setCurrentPresentation(null);
  }, []);

  const pausePresentation = useCallback(() => {
    setPresentationState(prev => ({ ...prev, isPaused: true }));
    onNotification?.('Presentation paused', 'info');
  }, [onNotification]);

  const resumePresentation = useCallback(() => {
    setPresentationState(prev => ({ ...prev, isPaused: false }));
    onNotification?.('Presentation resumed', 'info');
  }, [onNotification]);

  const nextSlide = useCallback(() => {
    const newState = presentationService.nextSlide(presentationState);
    setPresentationState(newState);
  }, [presentationState]);

  const previousSlide = useCallback(() => {
    const newState = presentationService.previousSlide(presentationState);
    setPresentationState(newState);
  }, [presentationState]);

  const gotoSlide = useCallback((slideIndex: number) => {
    const newState = presentationService.gotoSlide(presentationState, slideIndex);
    setPresentationState(newState);
  }, [presentationState]);

  // Slide Management
  const addSlide = useCallback((slide: Partial<PresentationSlide>) => {
    if (!currentPresentation) return;

    const newSlide: PresentationSlide = {
      id: `slide-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: 'New Slide',
      viewport: { ...viewport },
      focusElements: [],
      highlightElements: [],
      transition: { type: 'fade', duration: 500, easing: 'ease-in-out' },
      notes: '',
      ...slide
    };

    const updatedPresentation = {
      ...currentPresentation,
      slides: [...currentPresentation.slides, newSlide],
      updatedAt: new Date()
    };

    setCurrentPresentation(updatedPresentation);
    setPresentations(prev => prev.map(p => p.id === updatedPresentation.id ? updatedPresentation : p));
  }, [currentPresentation, viewport]);

  const updateSlide = useCallback((slideId: string, updates: Partial<PresentationSlide>) => {
    if (!currentPresentation) return;

    const updatedSlides = currentPresentation.slides.map(slide =>
      slide.id === slideId ? { ...slide, ...updates } : slide
    );

    const updatedPresentation = {
      ...currentPresentation,
      slides: updatedSlides,
      updatedAt: new Date()
    };

    setCurrentPresentation(updatedPresentation);
    setPresentations(prev => prev.map(p => p.id === updatedPresentation.id ? updatedPresentation : p));
  }, [currentPresentation]);

  const deleteSlide = useCallback((slideId: string) => {
    if (!currentPresentation || currentPresentation.slides.length <= 1) return;

    const updatedSlides = currentPresentation.slides.filter(slide => slide.id !== slideId);
    const updatedPresentation = {
      ...currentPresentation,
      slides: updatedSlides,
      updatedAt: new Date()
    };

    setCurrentPresentation(updatedPresentation);
    setPresentations(prev => prev.map(p => p.id === updatedPresentation.id ? updatedPresentation : p));

    // Adjust current slide index if necessary
    if (presentationState.currentSlideIndex >= updatedSlides.length) {
      setPresentationState(prev => ({ ...prev, currentSlideIndex: updatedSlides.length - 1 }));
    }
  }, [currentPresentation, presentationState.currentSlideIndex]);

  const duplicateSlide = useCallback((slideId: string) => {
    if (!currentPresentation) return;

    const slideIndex = currentPresentation.slides.findIndex(slide => slide.id === slideId);
    if (slideIndex === -1) return;

    const originalSlide = currentPresentation.slides[slideIndex];
    const duplicatedSlide: PresentationSlide = {
      ...originalSlide,
      id: `slide-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: `${originalSlide.title} (Copy)`
    };

    const updatedSlides = [
      ...currentPresentation.slides.slice(0, slideIndex + 1),
      duplicatedSlide,
      ...currentPresentation.slides.slice(slideIndex + 1)
    ];

    const updatedPresentation = {
      ...currentPresentation,
      slides: updatedSlides,
      updatedAt: new Date()
    };

    setCurrentPresentation(updatedPresentation);
    setPresentations(prev => prev.map(p => p.id === updatedPresentation.id ? updatedPresentation : p));
  }, [currentPresentation]);

  const reorderSlides = useCallback((fromIndex: number, toIndex: number) => {
    if (!currentPresentation) return;

    const slides = [...currentPresentation.slides];
    const [movedSlide] = slides.splice(fromIndex, 1);
    slides.splice(toIndex, 0, movedSlide);

    const updatedPresentation = {
      ...currentPresentation,
      slides,
      updatedAt: new Date()
    };

    setCurrentPresentation(updatedPresentation);
    setPresentations(prev => prev.map(p => p.id === updatedPresentation.id ? updatedPresentation : p));
  }, [currentPresentation]);

  // Auto-generation
  const generateSlidesFromElements = useCallback(() => {
    if (!currentPresentation) return;

    const generatedSlides = presentationService.generateSlidesFromElements(elements, viewport);
    const updatedPresentation = {
      ...currentPresentation,
      slides: generatedSlides,
      updatedAt: new Date()
    };

    setCurrentPresentation(updatedPresentation);
    setPresentations(prev => prev.map(p => p.id === updatedPresentation.id ? updatedPresentation : p));
    onNotification?.(`Generated ${generatedSlides.length} slides from canvas elements`, 'success');
  }, [currentPresentation, elements, viewport, onNotification]);

  const createSlideFromCurrentView = useCallback(() => {
    addSlide({
      title: 'Current View',
      description: 'Slide created from current viewport',
      viewport: { ...viewport },
      focusElements: [],
      highlightElements: []
    });
    onNotification?.('Slide created from current view', 'success');
  }, [addSlide, viewport, onNotification]);

  const createSlideFromSelection = useCallback((selectedElementIds: string[]) => {
    if (selectedElementIds.length === 0) return;

    addSlide({
      title: `Selection (${selectedElementIds.length} items)`,
      description: `Slide focusing on ${selectedElementIds.length} selected elements`,
      viewport: { ...viewport },
      focusElements: selectedElementIds,
      highlightElements: selectedElementIds
    });
    onNotification?.(`Slide created from ${selectedElementIds.length} selected elements`, 'success');
  }, [addSlide, viewport, onNotification]);

  // Annotations
  const addAnnotation = useCallback((annotation: Omit<PresentationAnnotation, 'id'>) => {
    const newAnnotation: PresentationAnnotation = {
      ...annotation,
      id: `annotation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    presentationService.addAnnotation(newAnnotation);
  }, []);

  const removeAnnotation = useCallback((annotationId: string) => {
    presentationService.removeAnnotation(annotationId);
  }, []);

  const clearAnnotations = useCallback(() => {
    setPresentationState(prev => ({ ...prev, annotations: [] }));
  }, []);

  // Presentation Controls
  const toggleFullscreen = useCallback(() => {
    const newFullscreenState = !presentationState.isFullscreen;
    setPresentationState(prev => ({ ...prev, isFullscreen: newFullscreenState }));
    
    if (newFullscreenState && containerRef.current?.requestFullscreen) {
      containerRef.current.requestFullscreen().catch(console.error);
    } else if (!newFullscreenState && document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(console.error);
    }
  }, [presentationState.isFullscreen]);

  const toggleNotes = useCallback(() => {
    setPresentationState(prev => ({ ...prev, showNotes: !prev.showNotes }));
  }, []);

  const toggleThumbnails = useCallback(() => {
    setPresentationState(prev => ({ ...prev, showThumbnails: !prev.showThumbnails }));
  }, []);

  const setMousePosition = useCallback((position: { x: number; y: number }) => {
    setPresentationState(prev => ({ ...prev, mousePosition: position }));
  }, []);

  // Settings
  const updatePresentationSettings = useCallback((settings: Partial<PresentationConfig['settings']>) => {
    if (!currentPresentation) return;

    const updatedPresentation = {
      ...currentPresentation,
      settings: { ...currentPresentation.settings, ...settings },
      updatedAt: new Date()
    };

    setCurrentPresentation(updatedPresentation);
    setPresentations(prev => prev.map(p => p.id === updatedPresentation.id ? updatedPresentation : p));
  }, [currentPresentation]);

  // Derived state
  const currentSlide = currentPresentation 
    ? currentPresentation.slides[presentationState.currentSlideIndex] || null
    : null;

  const isInPresentationMode = presentationState.isActive;

  return {
    // State
    presentations,
    currentPresentation,
    presentationState,
    currentSlide,
    isInPresentationMode,
    
    // Actions
    createPresentation,
    startPresentation,
    stopPresentation,
    pausePresentation,
    resumePresentation,
    nextSlide,
    previousSlide,
    gotoSlide,
    
    // Slide Management
    addSlide,
    updateSlide,
    deleteSlide,
    duplicateSlide,
    reorderSlides,
    
    // Auto-generation
    generateSlidesFromElements,
    createSlideFromCurrentView,
    createSlideFromSelection,
    
    // Annotations
    addAnnotation,
    removeAnnotation,
    clearAnnotations,
    
    // Presentation Controls
    toggleFullscreen,
    toggleNotes,
    toggleThumbnails,
    setMousePosition,
    
    // Settings
    updatePresentationSettings
  };
};