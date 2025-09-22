/**
 * Template Service
 * Handles template management, gallery operations, and built-in templates
 */

import { 
  Template, 
  TemplateCategory, 
  TemplateFilter, 
  TemplateCreationData, 
  TemplateUsageData,
  BuiltInTemplate
} from '../types/templates';
import { CanvasElement } from '../types/canvas';
import { User } from '../types/collaboration';

// Built-in template definitions
const BUILT_IN_TEMPLATES: BuiltInTemplate[] = [
  {
    name: 'SWOT Analysis',
    description: 'Analyze Strengths, Weaknesses, Opportunities, and Threats',
    category: 'business',
    tags: ['analysis', 'strategy', 'planning'],
    difficulty: 'beginner',
    centerPosition: { x: 0, y: 0 },
    elements: [
      {
        type: 'rectangle',
        position: { x: -200, y: -150 },
        data: {
          width: 180,
          height: 120,
          fillColor: 'rgba(34, 197, 94, 0.2)',
          strokeColor: '#22c55e',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: -110, y: -130 },
        data: {
          text: 'Strengths',
          fontSize: 18,
          fontWeight: 'bold',
          color: '#22c55e'
        }
      },
      {
        type: 'rectangle',
        position: { x: 20, y: -150 },
        data: {
          width: 180,
          height: 120,
          fillColor: 'rgba(239, 68, 68, 0.2)',
          strokeColor: '#ef4444',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: 110, y: -130 },
        data: {
          text: 'Weaknesses',
          fontSize: 18,
          fontWeight: 'bold',
          color: '#ef4444'
        }
      },
      {
        type: 'rectangle',
        position: { x: -200, y: 30 },
        data: {
          width: 180,
          height: 120,
          fillColor: 'rgba(59, 130, 246, 0.2)',
          strokeColor: '#3b82f6',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: -110, y: 50 },
        data: {
          text: 'Opportunities',
          fontSize: 18,
          fontWeight: 'bold',
          color: '#3b82f6'
        }
      },
      {
        type: 'rectangle',
        position: { x: 20, y: 30 },
        data: {
          width: 180,
          height: 120,
          fillColor: 'rgba(245, 158, 11, 0.2)',
          strokeColor: '#f59e0b',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: 110, y: 50 },
        data: {
          text: 'Threats',
          fontSize: 18,
          fontWeight: 'bold',
          color: '#f59e0b'
        }
      }
    ]
  },
  {
    name: 'Mind Map',
    description: 'Basic mind map structure for brainstorming',
    category: 'creative',
    tags: ['brainstorming', 'ideas', 'planning'],
    difficulty: 'beginner',
    centerPosition: { x: 0, y: 0 },
    elements: [
      {
        type: 'circle',
        position: { x: 0, y: 0 },
        data: {
          radius: 60,
          fillColor: 'rgba(139, 92, 246, 0.3)',
          strokeColor: '#8b5cf6',
          strokeWidth: 3
        }
      },
      {
        type: 'text',
        position: { x: 0, y: 0 },
        data: {
          text: 'Central Topic',
          fontSize: 16,
          fontWeight: 'bold',
          color: '#8b5cf6',
          textAlign: 'center'
        }
      },
      // Branch 1
      {
        type: 'connector',
        position: { x: 60, y: 0 },
        data: {
          endX: 120,
          endY: -60,
          strokeColor: '#8b5cf6',
          strokeWidth: 3
        }
      },
      {
        type: 'circle',
        position: { x: 150, y: -60 },
        data: {
          radius: 40,
          fillColor: 'rgba(34, 197, 94, 0.3)',
          strokeColor: '#22c55e',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: 150, y: -60 },
        data: {
          text: 'Branch 1',
          fontSize: 14,
          color: '#22c55e',
          textAlign: 'center'
        }
      },
      // Branch 2
      {
        type: 'connector',
        position: { x: 60, y: 0 },
        data: {
          endX: 120,
          endY: 60,
          strokeColor: '#8b5cf6',
          strokeWidth: 3
        }
      },
      {
        type: 'circle',
        position: { x: 150, y: 60 },
        data: {
          radius: 40,
          fillColor: 'rgba(239, 68, 68, 0.3)',
          strokeColor: '#ef4444',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: 150, y: 60 },
        data: {
          text: 'Branch 2',
          fontSize: 14,
          color: '#ef4444',
          textAlign: 'center'
        }
      },
      // Branch 3
      {
        type: 'connector',
        position: { x: -60, y: 0 },
        data: {
          endX: -120,
          endY: -60,
          strokeColor: '#8b5cf6',
          strokeWidth: 3
        }
      },
      {
        type: 'circle',
        position: { x: -150, y: -60 },
        data: {
          radius: 40,
          fillColor: 'rgba(59, 130, 246, 0.3)',
          strokeColor: '#3b82f6',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: -150, y: -60 },
        data: {
          text: 'Branch 3',
          fontSize: 14,
          color: '#3b82f6',
          textAlign: 'center'
        }
      }
    ]
  },
  {
    name: 'Project Timeline',
    description: 'Visualize project phases and milestones',
    category: 'project-management',
    tags: ['timeline', 'planning', 'milestones'],
    difficulty: 'intermediate',
    centerPosition: { x: 0, y: 0 },
    elements: [
      // Timeline line
      {
        type: 'connector',
        position: { x: -300, y: 0 },
        data: {
          endX: 600,
          endY: 0,
          strokeColor: '#6b7280',
          strokeWidth: 4
        }
      },
      // Phase 1
      {
        type: 'circle',
        position: { x: -200, y: 0 },
        data: {
          radius: 15,
          fillColor: '#22c55e',
          strokeColor: '#16a34a',
          strokeWidth: 2
        }
      },
      {
        type: 'rectangle',
        position: { x: -250, y: -80 },
        data: {
          width: 100,
          height: 60,
          fillColor: 'rgba(34, 197, 94, 0.1)',
          strokeColor: '#22c55e',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: -200, y: -50 },
        data: {
          text: 'Phase 1',
          fontSize: 14,
          fontWeight: 'bold',
          color: '#22c55e',
          textAlign: 'center'
        }
      },
      // Phase 2
      {
        type: 'circle',
        position: { x: 0, y: 0 },
        data: {
          radius: 15,
          fillColor: '#f59e0b',
          strokeColor: '#d97706',
          strokeWidth: 2
        }
      },
      {
        type: 'rectangle',
        position: { x: -50, y: 40 },
        data: {
          width: 100,
          height: 60,
          fillColor: 'rgba(245, 158, 11, 0.1)',
          strokeColor: '#f59e0b',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: 0, y: 70 },
        data: {
          text: 'Phase 2',
          fontSize: 14,
          fontWeight: 'bold',
          color: '#f59e0b',
          textAlign: 'center'
        }
      },
      // Phase 3
      {
        type: 'circle',
        position: { x: 200, y: 0 },
        data: {
          radius: 15,
          fillColor: '#3b82f6',
          strokeColor: '#2563eb',
          strokeWidth: 2
        }
      },
      {
        type: 'rectangle',
        position: { x: 150, y: -80 },
        data: {
          width: 100,
          height: 60,
          fillColor: 'rgba(59, 130, 246, 0.1)',
          strokeColor: '#3b82f6',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: 200, y: -50 },
        data: {
          text: 'Phase 3',
          fontSize: 14,
          fontWeight: 'bold',
          color: '#3b82f6',
          textAlign: 'center'
        }
      }
    ]
  },
  {
    name: 'Organizational Chart',
    description: 'Hierarchical structure for teams and organizations',
    category: 'business',
    tags: ['organization', 'hierarchy', 'structure'],
    difficulty: 'intermediate',
    centerPosition: { x: 0, y: -100 },
    elements: [
      // CEO
      {
        type: 'rectangle',
        position: { x: -75, y: -200 },
        data: {
          width: 150,
          height: 80,
          fillColor: 'rgba(139, 92, 246, 0.2)',
          strokeColor: '#8b5cf6',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: 0, y: -160 },
        data: {
          text: 'CEO',
          fontSize: 16,
          fontWeight: 'bold',
          color: '#8b5cf6',
          textAlign: 'center'
        }
      },
      // Department 1
      {
        type: 'connector',
        position: { x: 0, y: -120 },
        data: {
          endX: -150,
          endY: -50,
          strokeColor: '#6b7280',
          strokeWidth: 2
        }
      },
      {
        type: 'rectangle',
        position: { x: -225, y: -90 },
        data: {
          width: 150,
          height: 80,
          fillColor: 'rgba(34, 197, 94, 0.2)',
          strokeColor: '#22c55e',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: -150, y: -50 },
        data: {
          text: 'Department A',
          fontSize: 14,
          color: '#22c55e',
          textAlign: 'center'
        }
      },
      // Department 2
      {
        type: 'connector',
        position: { x: 0, y: -120 },
        data: {
          endX: 150,
          endY: -50,
          strokeColor: '#6b7280',
          strokeWidth: 2
        }
      },
      {
        type: 'rectangle',
        position: { x: 75, y: -90 },
        data: {
          width: 150,
          height: 80,
          fillColor: 'rgba(239, 68, 68, 0.2)',
          strokeColor: '#ef4444',
          strokeWidth: 2
        }
      },
      {
        type: 'text',
        position: { x: 150, y: -50 },
        data: {
          text: 'Department B',
          fontSize: 14,
          color: '#ef4444',
          textAlign: 'center'
        }
      }
    ]
  }
];

class TemplateService {
  private templates: Template[] = [];
  private usageData: TemplateUsageData[] = [];
  private eventListeners: Map<string, ((data: unknown) => void)[]> = new Map();

  constructor() {
    this.initializeBuiltInTemplates();
  }

  // Initialize built-in templates
  private initializeBuiltInTemplates(): void {
    BUILT_IN_TEMPLATES.forEach((builtIn, index) => {
      const template: Template = {
        id: `builtin-${index + 1}`,
        name: builtIn.name,
        description: builtIn.description,
        category: builtIn.category,
        thumbnail: '', // Would be generated from elements
        tags: builtIn.tags,
        elements: builtIn.elements.map((el, elIndex) => ({
          ...el,
          id: `${index}-${elIndex}`,
          position: {
            x: el.position.x + builtIn.centerPosition.x,
            y: el.position.y + builtIn.centerPosition.y
          }
        })) as CanvasElement[],
        author: 'System',
        createdBy: 'System',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
        isPublic: true,
        isBuiltIn: true,
        usageCount: Math.floor(Math.random() * 1000) + 100,
        rating: 4.5 + Math.random() * 0.5,
        difficulty: builtIn.difficulty,
        viewport: {
          x: builtIn.centerPosition.x,
          y: builtIn.centerPosition.y,
          zoom: 1
        },
        metadata: {
          estimatedTime: 15 + Math.floor(Math.random() * 30),
          targetAudience: ['professionals', 'students'],
          objectives: [`Create ${builtIn.name.toLowerCase()}`, 'Organize information effectively']
        }
      };
      this.templates.push(template);
    });
  }

  // Template Management
  createTemplate(data: TemplateCreationData, elements: CanvasElement[], currentUser: User, viewport: { x: number; y: number; zoom: number }): Template {
    const template: Template = {
      id: `template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: data.name,
      description: data.description,
      category: data.category,
      thumbnail: '', // Would be generated
      tags: data.tags,
      elements: elements.map(el => ({ ...el })), // Deep copy
      author: currentUser.id,
      createdBy: currentUser.id,
      createdAt: new Date(),
      updatedAt: new Date(),
      isPublic: data.isPublic,
      isBuiltIn: false,
      usageCount: 0,
      rating: 0,
      difficulty: 'intermediate', // Default difficulty
      viewport,
      metadata: data.metadata
    };

    this.templates.push(template);
    this.emit('templateCreated', template);
    return template;
  }

  updateTemplate(templateId: string, updates: Partial<Template>): boolean {
    const index = this.templates.findIndex(t => t.id === templateId);
    if (index === -1) return false;

    this.templates[index] = {
      ...this.templates[index],
      ...updates,
      updatedAt: new Date()
    };

    this.emit('templateUpdated', this.templates[index]);
    return true;
  }

  deleteTemplate(templateId: string): boolean {
    const index = this.templates.findIndex(t => t.id === templateId);
    if (index === -1) return false;

    const template = this.templates[index];
    if (template.isBuiltIn) return false; // Can't delete built-in templates

    this.templates.splice(index, 1);
    this.emit('templateDeleted', template);
    return true;
  }

  getTemplate(templateId: string): Template | null {
    return this.templates.find(t => t.id === templateId) || null;
  }

  getAllTemplates(): Template[] {
    return [...this.templates];
  }

  getFilteredTemplates(filter: TemplateFilter): Template[] {
    return this.templates.filter(template => {
      if (filter.categories && filter.categories.length > 0) {
        if (!filter.categories.includes(template.category)) return false;
      }

      if (filter.tags && filter.tags.length > 0) {
        if (!filter.tags.some(tag => template.tags.includes(tag))) return false;
      }

      if (filter.difficulty && filter.difficulty.length > 0) {
        if (!template.difficulty || !filter.difficulty.includes(template.difficulty)) return false;
      }

      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        if (!template.name.toLowerCase().includes(query) && 
            !template.description.toLowerCase().includes(query) &&
            !template.tags.some(tag => tag.toLowerCase().includes(query))) {
          return false;
        }
      }

      if (filter.authorId && template.author !== filter.authorId) return false;
      if (filter.isBuiltIn !== undefined && template.isBuiltIn !== filter.isBuiltIn) return false;
      if (filter.minRating && template.rating < filter.minRating) return false;

      return true;
    });
  }

  getTemplatesByCategory(category: TemplateCategory): Template[] {
    return this.templates.filter(t => t.category === category);
  }

  getPopularTemplates(limit: number = 10): Template[] {
    return [...this.templates]
      .sort((a, b) => b.usageCount - a.usageCount)
      .slice(0, limit);
  }

  getRecentTemplates(limit: number = 10): Template[] {
    return [...this.templates]
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .slice(0, limit);
  }

  // Template Usage
  useTemplate(templateId: string, userId: string): CanvasElement[] {
    const template = this.getTemplate(templateId);
    if (!template) return [];

    // Record usage
    this.usageData.push({
      templateId,
      userId,
      usedAt: new Date()
    });

    // Increment usage count
    template.usageCount++;
    this.emit('templateUsed', { templateId, userId });

    // Return elements with new IDs
    return template.elements.map(element => ({
      ...element,
      id: `element-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }));
  }

  rateTemplate(templateId: string, rating: number, userId: string): boolean {
    const template = this.getTemplate(templateId);
    if (!template || rating < 1 || rating > 5) return false;

    // In a real app, you'd store individual ratings and calculate average
    // For now, we'll just update the template rating
    template.rating = (template.rating + rating) / 2;
    this.emit('templateRated', { templateId, rating, userId });
    return true;
  }

  // Search and Discovery
  searchTemplates(query: string): Template[] {
    const searchTerms = query.toLowerCase().split(' ');
    
    return this.templates.filter(template => {
      const searchableText = `${template.name} ${template.description} ${template.tags.join(' ')}`.toLowerCase();
      return searchTerms.every(term => searchableText.includes(term));
    });
  }

  getRecommendedTemplates(userId: string, limit: number = 5): Template[] {
    // Simple recommendation based on usage patterns
    const userUsage = this.usageData.filter(u => u.userId === userId);
    const usedCategories = userUsage.map(u => {
      const template = this.getTemplate(u.templateId);
      return template?.category;
    }).filter(Boolean) as TemplateCategory[];

    const categoryPreferences = usedCategories.reduce((acc, category) => {
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<TemplateCategory, number>);

    const preferredCategories = Object.entries(categoryPreferences)
      .sort(([, a], [, b]) => b - a)
      .map(([category]) => category as TemplateCategory);

    if (preferredCategories.length === 0) {
      // Return popular templates for new users
      return this.getPopularTemplates(limit);
    }

    const recommended = this.templates
      .filter(t => preferredCategories.includes(t.category))
      .filter(t => !userUsage.some(u => u.templateId === t.id))
      .sort((a, b) => b.rating - a.rating)
      .slice(0, limit);

    return recommended;
  }

  // Statistics
  getTemplateStats() {
    const totalTemplates = this.templates.length;
    const builtInTemplates = this.templates.filter(t => t.isBuiltIn).length;
    const userTemplates = totalTemplates - builtInTemplates;
    const totalUsage = this.usageData.length;
    
    const categoryStats = this.templates.reduce((acc, template) => {
      acc[template.category] = (acc[template.category] || 0) + 1;
      return acc;
    }, {} as Record<TemplateCategory, number>);

    const averageRating = this.templates.length > 0 
      ? this.templates.reduce((sum, t) => sum + t.rating, 0) / this.templates.length 
      : 0;

    const topCategories = Object.entries(categoryStats)
      .map(([category, count]) => ({ category: category as TemplateCategory, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalTemplates,
      builtInTemplates,
      userTemplates,
      totalUsage,
      categoryStats,
      averageRating: Math.round(averageRating * 10) / 10,
      topCategories
    };
  }

  // Event System
  on(event: string, callback: (data: unknown) => void): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  off(event: string, callback: (data: unknown) => void): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index !== -1) {
        listeners.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: unknown): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => callback(data));
    }
  }
}

// Export singleton instance
export const templateService = new TemplateService();
export default templateService;