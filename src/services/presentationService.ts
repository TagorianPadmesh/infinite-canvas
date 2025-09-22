/**
 * Presentation Service
 * Handles presentation mode functionality and slideshow management
 */

import {
  PresentationConfig,
  PresentationSlide,
  PresentationState,
  PresentationSettings,
  PresentationAnnotation,
  SlideTransition,
  PresentationEvent,
  FocusArea,
  DEFAULT_PRESENTATION_SETTINGS,
  DEFAULT_SLIDE_TRANSITION
} from '../types/presentation';
import { CanvasElement, ViewportState, Point } from '../types/canvas';
import { User } from '../types/collaboration';

export class PresentationService {
  private presentations = new Map<string, PresentationConfig>();
  private currentPresentation: PresentationConfig | null = null;
  private eventListeners = new Set<(event: PresentationEvent) => void>();
  private autoAdvanceTimer: NodeJS.Timeout | null = null;
  private fullscreenElement: HTMLElement | null = null;

  // Create new presentation
  createPresentation(
    title: string,
    elements: CanvasElement[],
    viewport: ViewportState,
    user: User
  ): PresentationConfig {
    const id = `presentation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    // Create initial slide from current canvas state
    const initialSlide: PresentationSlide = {
      id: `slide-${Date.now()}`,
      title: 'Overview',
      description: 'Canvas overview',
      viewport: { ...viewport },
      focusElements: [],
      highlightElements: [],
      transition: { ...DEFAULT_SLIDE_TRANSITION },
      notes: ''
    };

    const presentation: PresentationConfig = {
      id,
      title,
      description: '',
      slides: [initialSlide],
      settings: { ...DEFAULT_PRESENTATION_SETTINGS },
      createdBy: user,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.presentations.set(id, presentation);
    return presentation;
  }

  // Generate slides automatically from canvas elements
  generateSlidesFromElements(elements: CanvasElement[], viewport: ViewportState): PresentationSlide[] {
    const slides: PresentationSlide[] = [];

    // Overview slide
    slides.push({
      id: `slide-overview-${Date.now()}`,
      title: 'Overview',
      description: 'Complete canvas overview',
      viewport: this.calculateOverviewViewport(elements, viewport),
      focusElements: [],
      highlightElements: elements.map(el => el.id),
      transition: { ...DEFAULT_SLIDE_TRANSITION },
      notes: 'This slide shows the complete canvas with all elements.'
    });

    // Group elements by proximity for logical slides
    const elementGroups = this.groupElementsByProximity(elements);
    
    elementGroups.forEach((group, index) => {
      const focusViewport = this.calculateFocusViewport(group, viewport);
      
      slides.push({
        id: `slide-group-${index}-${Date.now()}`,
        title: `Section ${index + 1}`,
        description: `Focus on ${group.length} element${group.length > 1 ? 's' : ''}`,
        viewport: focusViewport,
        focusElements: group.map(el => el.id),
        highlightElements: group.map(el => el.id),
        transition: { type: 'zoom-in', duration: 800, easing: 'ease-in-out' },
        notes: `This section contains ${group.length} related elements.`
      });
    });

    // Individual element slides for detailed view
    elements.forEach((element, index) => {
      const detailViewport = this.calculateElementDetailViewport(element, viewport);
      
      slides.push({
        id: `slide-detail-${element.id}`,
        title: this.getElementTitle(element),
        description: `Detailed view of ${element.type}`,
        viewport: detailViewport,
        focusElements: [element.id],
        highlightElements: [element.id],
        transition: { type: 'zoom-in', duration: 600, easing: 'ease-in-out' },
        notes: `Detailed focus on this ${element.type} element.`
      });
    });

    return slides;
  }

  // Start presentation
  startPresentation(presentationId: string, containerElement: HTMLElement): boolean {
    const presentation = this.presentations.get(presentationId);
    if (!presentation) return false;

    this.currentPresentation = presentation;
    this.fullscreenElement = containerElement;

    // Enter fullscreen if supported
    if (containerElement.requestFullscreen) {
      containerElement.requestFullscreen().catch(console.error);
    }

    this.emitEvent({
      type: 'start',
      timestamp: new Date(),
      userId: presentation.createdBy.id,
      data: { presentationId }
    });

    return true;
  }

  // Stop presentation
  stopPresentation(): void {
    if (!this.currentPresentation) return;

    this.clearAutoAdvanceTimer();
    
    // Exit fullscreen
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(console.error);
    }

    this.emitEvent({
      type: 'stop',
      timestamp: new Date(),
      userId: this.currentPresentation.createdBy.id
    });

    this.currentPresentation = null;
    this.fullscreenElement = null;
  }

  // Navigate slides
  nextSlide(state: PresentationState): PresentationState {
    if (!this.currentPresentation) return state;

    const maxIndex = this.currentPresentation.slides.length - 1;
    const newIndex = state.currentSlideIndex < maxIndex 
      ? state.currentSlideIndex + 1 
      : this.currentPresentation.settings.loopPresentation ? 0 : maxIndex;

    if (newIndex !== state.currentSlideIndex) {
      this.emitEvent({
        type: 'next-slide',
        timestamp: new Date(),
        userId: this.currentPresentation.createdBy.id,
        data: { slideIndex: newIndex }
      });
    }

    return { ...state, currentSlideIndex: newIndex };
  }

  previousSlide(state: PresentationState): PresentationState {
    if (!this.currentPresentation) return state;

    const maxIndex = this.currentPresentation.slides.length - 1;
    const newIndex = state.currentSlideIndex > 0 
      ? state.currentSlideIndex - 1 
      : this.currentPresentation.settings.loopPresentation ? maxIndex : 0;

    if (newIndex !== state.currentSlideIndex) {
      this.emitEvent({
        type: 'previous-slide',
        timestamp: new Date(),
        userId: this.currentPresentation.createdBy.id,
        data: { slideIndex: newIndex }
      });
    }

    return { ...state, currentSlideIndex: newIndex };
  }

  gotoSlide(state: PresentationState, slideIndex: number): PresentationState {
    if (!this.currentPresentation) return state;

    const maxIndex = this.currentPresentation.slides.length - 1;
    const newIndex = Math.max(0, Math.min(slideIndex, maxIndex));

    if (newIndex !== state.currentSlideIndex) {
      this.emitEvent({
        type: 'goto-slide',
        timestamp: new Date(),
        userId: this.currentPresentation.createdBy.id,
        data: { slideIndex: newIndex }
      });
    }

    return { ...state, currentSlideIndex: newIndex };
  }

  // Auto-advance functionality
  startAutoAdvance(state: PresentationState, onStateChange: (state: PresentationState) => void): void {
    if (!this.currentPresentation?.settings.autoAdvance) return;

    this.clearAutoAdvanceTimer();
    
    const currentSlide = this.currentPresentation.slides[state.currentSlideIndex];
    const duration = currentSlide.duration || 5000; // Default 5 seconds

    this.autoAdvanceTimer = setTimeout(() => {
      const newState = this.nextSlide(state);
      onStateChange(newState);
      
      if (newState.currentSlideIndex !== state.currentSlideIndex) {
        this.startAutoAdvance(newState, onStateChange);
      }
    }, duration);
  }

  private clearAutoAdvanceTimer(): void {
    if (this.autoAdvanceTimer) {
      clearTimeout(this.autoAdvanceTimer);
      this.autoAdvanceTimer = null;
    }
  }

  // Annotation management
  addAnnotation(annotation: PresentationAnnotation): void {
    this.emitEvent({
      type: 'annotation-added',
      timestamp: new Date(),
      userId: this.currentPresentation?.createdBy.id || 'unknown',
      data: annotation
    });
  }

  removeAnnotation(annotationId: string): void {
    this.emitEvent({
      type: 'annotation-removed',
      timestamp: new Date(),
      userId: this.currentPresentation?.createdBy.id || 'unknown',
      data: { annotationId }
    });
  }

  // Utility methods
  private calculateOverviewViewport(elements: CanvasElement[], currentViewport: ViewportState): ViewportState {
    if (elements.length === 0) return currentViewport;

    // Calculate bounding box of all elements
    const bounds = this.calculateElementsBounds(elements);
    const padding = 100;

    return {
      x: bounds.x - padding,
      y: bounds.y - padding,
      zoom: Math.min(
        window.innerWidth / (bounds.width + padding * 2),
        window.innerHeight / (bounds.height + padding * 2),
        1
      )
    };
  }

  private calculateFocusViewport(elements: CanvasElement[], currentViewport: ViewportState): ViewportState {
    if (elements.length === 0) return currentViewport;

    const bounds = this.calculateElementsBounds(elements);
    const padding = 50;

    return {
      x: bounds.x - padding,
      y: bounds.y - padding,
      zoom: Math.min(
        window.innerWidth / (bounds.width + padding * 2),
        window.innerHeight / (bounds.height + padding * 2),
        2
      )
    };
  }

  private calculateElementDetailViewport(element: CanvasElement, currentViewport: ViewportState): ViewportState {
    const padding = 30;
    const elementWidth = element.data.width || 100;
    const elementHeight = element.data.height || 100;

    return {
      x: element.position.x - padding,
      y: element.position.y - padding,
      zoom: Math.min(
        window.innerWidth / (elementWidth + padding * 2),
        window.innerHeight / (elementHeight + padding * 2),
        3
      )
    };
  }

  private calculateElementsBounds(elements: CanvasElement[]) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    elements.forEach(element => {
      const width = element.data.width || 100;
      const height = element.data.height || 100;

      minX = Math.min(minX, element.position.x);
      minY = Math.min(minY, element.position.y);
      maxX = Math.max(maxX, element.position.x + width);
      maxY = Math.max(maxY, element.position.y + height);
    });

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY
    };
  }

  private groupElementsByProximity(elements: CanvasElement[]): CanvasElement[][] {
    const groups: CanvasElement[][] = [];
    const processed = new Set<string>();
    const proximityThreshold = 200;

    elements.forEach(element => {
      if (processed.has(element.id)) return;

      const group: CanvasElement[] = [element];
      processed.add(element.id);

      // Find nearby elements
      elements.forEach(other => {
        if (processed.has(other.id)) return;

        const distance = Math.sqrt(
          Math.pow(element.position.x - other.position.x, 2) +
          Math.pow(element.position.y - other.position.y, 2)
        );

        if (distance <= proximityThreshold) {
          group.push(other);
          processed.add(other.id);
        }
      });

      groups.push(group);
    });

    return groups;
  }

  private getElementTitle(element: CanvasElement): string {
    if (element.type === 'text' && element.data.text) {
      return element.data.text.substring(0, 30) + (element.data.text.length > 30 ? '...' : '');
    }
    return `${element.type.charAt(0).toUpperCase() + element.type.slice(1)} Element`;
  }

  // Event system
  addEventListener(listener: (event: PresentationEvent) => void): void {
    this.eventListeners.add(listener);
  }

  removeEventListener(listener: (event: PresentationEvent) => void): void {
    this.eventListeners.delete(listener);
  }

  private emitEvent(event: PresentationEvent): void {
    this.eventListeners.forEach(listener => listener(event));
  }

  // Getters
  getCurrentPresentation(): PresentationConfig | null {
    return this.currentPresentation;
  }

  getPresentation(id: string): PresentationConfig | null {
    return this.presentations.get(id) || null;
  }

  getAllPresentations(): PresentationConfig[] {
    return Array.from(this.presentations.values());
  }
}

export const presentationService = new PresentationService();