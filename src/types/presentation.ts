/**
 * Presentation Mode Types
 * Types for slideshow presentation functionality
 */

import { CanvasElement, ViewportState, Point } from './canvas';
import { User } from './collaboration';

// Presentation Slide
export interface PresentationSlide {
  id: string;
  title: string;
  description?: string;
  viewport: ViewportState;
  focusElements: string[]; // Element IDs to focus on
  highlightElements: string[]; // Element IDs to highlight
  annotations?: PresentationAnnotation[];
  duration?: number; // Auto-advance duration in seconds
  transition: SlideTransition;
  notes?: string; // Presenter notes
}

// Slide Transitions
export type SlideTransitionType = 
  | 'fade' 
  | 'slide-left' 
  | 'slide-right' 
  | 'slide-up' 
  | 'slide-down' 
  | 'zoom-in' 
  | 'zoom-out'
  | 'none';

export interface SlideTransition {
  type: SlideTransitionType;
  duration: number; // in milliseconds
  easing: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out' | 'linear';
}

// Presentation Annotations
export interface PresentationAnnotation {
  id: string;
  type: 'pointer' | 'highlight' | 'callout' | 'arrow';
  position: Point;
  content?: string;
  style: {
    color: string;
    size: number;
    opacity: number;
  };
  animation?: {
    type: 'pulse' | 'bounce' | 'fade';
    duration: number;
  };
}

// Presentation Configuration
export interface PresentationConfig {
  id: string;
  title: string;
  description?: string;
  slides: PresentationSlide[];
  settings: PresentationSettings;
  createdBy: User;
  createdAt: Date;
  updatedAt: Date;
}

export interface PresentationSettings {
  autoAdvance: boolean;
  loopPresentation: boolean;
  showProgress: boolean;
  showNotes: boolean;
  showControls: boolean;
  enableRemoteControl: boolean;
  theme: PresentationTheme;
  mousePointer: {
    visible: boolean;
    style: 'dot' | 'arrow' | 'laser';
    color: string;
    size: number;
  };
}

export interface PresentationTheme {
  background: string;
  foreground: string;
  accent: string;
  dimOpacity: number; // Opacity for non-focused elements
}

// Presentation State
export interface PresentationState {
  isActive: boolean;
  isPaused: boolean;
  currentSlideIndex: number;
  isFullscreen: boolean;
  showNotes: boolean;
  showThumbnails: boolean;
  mousePosition?: Point;
  annotations: PresentationAnnotation[];
}

// Presentation Events
export type PresentationEventType = 
  | 'start'
  | 'stop'
  | 'pause'
  | 'resume'
  | 'next-slide'
  | 'previous-slide'
  | 'goto-slide'
  | 'annotation-added'
  | 'annotation-removed';

export interface PresentationEvent {
  type: PresentationEventType;
  timestamp: Date;
  userId: string;
  data?: any;
}

// Focus Area
export interface FocusArea {
  elements: string[];
  viewport: ViewportState;
  padding: number; // Extra space around focused elements
}

// Presenter View Data
export interface PresenterViewData {
  currentSlide: PresentationSlide;
  nextSlide?: PresentationSlide;
  previousSlide?: PresentationSlide;
  elapsedTime: number;
  totalTime: number;
  notes: string;
  progress: number; // 0-100
}

// Remote Control
export interface RemoteControlCommand {
  type: 'next' | 'previous' | 'goto' | 'start' | 'stop' | 'pause' | 'resume';
  data?: any;
  timestamp: Date;
  userId: string;
}

// Presentation Export Options
export interface PresentationExportOptions {
  format: 'pdf' | 'pptx' | 'html' | 'json';
  includeNotes: boolean;
  includeAnimations: boolean;
  quality: 'low' | 'medium' | 'high';
  pageSize?: 'A4' | 'Letter' | '16:9' | '4:3';
}

// Default Values
export const DEFAULT_SLIDE_TRANSITION: SlideTransition = {
  type: 'fade',
  duration: 500,
  easing: 'ease-in-out'
};

export const DEFAULT_PRESENTATION_SETTINGS: PresentationSettings = {
  autoAdvance: false,
  loopPresentation: false,
  showProgress: true,
  showNotes: false,
  showControls: true,
  enableRemoteControl: false,
  theme: {
    background: '#0f172a',
    foreground: '#f8fafc',
    accent: '#3b82f6',
    dimOpacity: 0.3
  },
  mousePointer: {
    visible: true,
    style: 'dot',
    color: '#ef4444',
    size: 12
  }
};

export const SLIDE_TRANSITION_TYPES: SlideTransitionType[] = [
  'none',
  'fade',
  'slide-left',
  'slide-right',
  'slide-up',
  'slide-down',
  'zoom-in',
  'zoom-out'
];