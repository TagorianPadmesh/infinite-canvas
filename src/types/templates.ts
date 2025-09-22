/**
 * Template Types
 * Defines interfaces for mind map templates and gallery system
 */

import { CanvasElement } from './canvas';

export interface Template {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  thumbnail: string;
  tags: string[];
  elements: CanvasElement[];
  author: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  isPublic: boolean;
  isBuiltIn: boolean;
  usageCount: number;
  rating: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
  metadata?: {
    estimatedTime: number; // in minutes
    targetAudience: string[];
    objectives: string[];
    prerequisites?: string[];
  };
}

export type TemplateCategory = 
  | 'business'
  | 'education'
  | 'personal'
  | 'project-management'
  | 'strategy'
  | 'creative'
  | 'science'
  | 'technology'
  | 'marketing'
  | 'custom';

export interface TemplateFilter {
  categories?: TemplateCategory[];
  tags?: string[];
  difficulty?: ('beginner' | 'intermediate' | 'advanced')[];
  searchQuery?: string;
  authorId?: string;
  isBuiltIn?: boolean;
  minRating?: number;
}

export interface TemplateCreationData {
  name: string;
  description: string;
  category: TemplateCategory;
  tags: string[];
  isPublic: boolean;
  metadata?: Template['metadata'];
}

export interface TemplateUsageData {
  templateId: string;
  userId: string;
  usedAt: Date;
  customizations?: {
    elementsAdded: number;
    elementsRemoved: number;
    elementsModified: number;
  };
}

export interface TemplateCollection {
  id: string;
  name: string;
  description: string;
  templates: string[]; // Template IDs
  author: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
  thumbnail?: string;
}

export interface BuiltInTemplate {
  name: string;
  description: string;
  category: TemplateCategory;
  tags: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  elements: Omit<CanvasElement, 'id'>[];
  centerPosition: { x: number; y: number };
}

// Predefined template configurations
export const TEMPLATE_CATEGORIES: Record<TemplateCategory, { label: string; icon: string; color: string }> = {
  business: {
    label: 'Business',
    icon: '💼',
    color: '#3b82f6'
  },
  education: {
    label: 'Education',
    icon: '🎓',
    color: '#10b981'
  },
  personal: {
    label: 'Personal',
    icon: '👤',
    color: '#8b5cf6'
  },
  'project-management': {
    label: 'Project Management',
    icon: '📊',
    color: '#f59e0b'
  },
  strategy: {
    label: 'Strategy',
    icon: '🎯',
    color: '#ef4444'
  },
  creative: {
    label: 'Creative',
    icon: '🎨',
    color: '#ec4899'
  },
  science: {
    label: 'Science',
    icon: '🔬',
    color: '#06b6d4'
  },
  technology: {
    label: 'Technology',
    icon: '💻',
    color: '#6366f1'
  },
  marketing: {
    label: 'Marketing',
    icon: '📈',
    color: '#84cc16'
  },
  custom: {
    label: 'Custom',
    icon: '⚙️',
    color: '#6b7280'
  }
};

export const DIFFICULTY_LEVELS = {
  beginner: {
    label: 'Beginner',
    color: '#10b981',
    description: 'Simple templates for getting started'
  },
  intermediate: {
    label: 'Intermediate',
    color: '#f59e0b',
    description: 'Moderate complexity with advanced features'
  },
  advanced: {
    label: 'Advanced',
    color: '#ef4444',
    description: 'Complex templates for experienced users'
  }
};