/**
 * Templates Hook
 * Provides state management for template gallery and operations
 */

import { useState, useEffect, useCallback } from 'react';
import { templateService } from '../services/templateService';
import { 
  Template, 
  TemplateCategory, 
  TemplateFilter, 
  TemplateCreationData
} from '../types/templates';
import { CanvasElement } from '../types/canvas';
import { User } from '../types/collaboration';

interface UseTemplatesProps {
  currentUser: User;
  onNotification?: (message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

interface UseTemplatesReturn {
  // State
  templates: Template[];
  filteredTemplates: Template[];
  popularTemplates: Template[];
  recentTemplates: Template[];
  recommendedTemplates: Template[];
  isLoading: boolean;
  stats: ReturnType<typeof templateService.getTemplateStats>;

  // Template Management
  createTemplate: (data: TemplateCreationData, elements: CanvasElement[], viewport: { x: number; y: number; zoom: number }) => Promise<Template>;
  updateTemplate: (templateId: string, updates: Partial<Template>) => Promise<boolean>;
  deleteTemplate: (templateId: string) => Promise<boolean>;
  useTemplate: (templateId: string) => Promise<CanvasElement[]>;
  rateTemplate: (templateId: string, rating: number) => Promise<boolean>;

  // Filtering and Search
  applyFilter: (filter: TemplateFilter) => void;
  clearFilter: () => void;
  searchTemplates: (query: string) => void;
  getTemplatesByCategory: (category: TemplateCategory) => Template[];

  // Utility Functions
  refreshTemplates: () => void;
  exportTemplate: (template: Template) => string;
  importTemplate: (templateData: string) => Promise<Template | null>;
}

export const useTemplates = ({ currentUser, onNotification }: UseTemplatesProps): UseTemplatesReturn => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<Template[]>([]);
  const [popularTemplates, setPopularTemplates] = useState<Template[]>([]);
  const [recentTemplates, setRecentTemplates] = useState<Template[]>([]);
  const [recommendedTemplates, setRecommendedTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentFilter, setCurrentFilter] = useState<TemplateFilter>({});
  const [stats, setStats] = useState(templateService.getTemplateStats());

  // Initialize templates
  useEffect(() => {
    const allTemplates = templateService.getAllTemplates();
    setTemplates(allTemplates);
    setFilteredTemplates(allTemplates);
    setPopularTemplates(templateService.getPopularTemplates(8));
    setRecentTemplates(templateService.getRecentTemplates(8));
    setRecommendedTemplates(templateService.getRecommendedTemplates(currentUser.id, 6));
    setStats(templateService.getTemplateStats());
  }, [currentUser.id]);

  // Set up event listeners
  useEffect(() => {
    const handleTemplateCreated = (template: unknown) => {
      const newTemplate = template as Template;
      setTemplates(prev => [...prev, newTemplate]);
      setStats(templateService.getTemplateStats());
      onNotification?.('Template created successfully', 'success');
    };

    const handleTemplateUpdated = (template: unknown) => {
      const updatedTemplate = template as Template;
      setTemplates(prev => prev.map(t => t.id === updatedTemplate.id ? updatedTemplate : t));
      setStats(templateService.getTemplateStats());
      onNotification?.('Template updated', 'success');
    };

    const handleTemplateDeleted = (template: unknown) => {
      const deletedTemplate = template as Template;
      setTemplates(prev => prev.filter(t => t.id !== deletedTemplate.id));
      setStats(templateService.getTemplateStats());
      onNotification?.('Template deleted', 'info');
    };

    const handleTemplateUsed = (data: unknown) => {
      const { templateId } = data as { templateId: string; userId: string };
      setTemplates(prev => prev.map(t => 
        t.id === templateId ? { ...t, usageCount: t.usageCount + 1 } : t
      ));
      setStats(templateService.getTemplateStats());
      onNotification?.('Template applied to canvas', 'success');
    };

    const handleTemplateRated = (data: unknown) => {
      const { templateId, rating } = data as { templateId: string; rating: number; userId: string };
      setTemplates(prev => prev.map(t => 
        t.id === templateId ? { ...t, rating } : t
      ));
      onNotification?.(`Template rated ${rating} stars`, 'success');
    };

    // Register event listeners
    templateService.on('templateCreated', handleTemplateCreated);
    templateService.on('templateUpdated', handleTemplateUpdated);
    templateService.on('templateDeleted', handleTemplateDeleted);
    templateService.on('templateUsed', handleTemplateUsed);
    templateService.on('templateRated', handleTemplateRated);

    // Cleanup
    return () => {
      templateService.off('templateCreated', handleTemplateCreated);
      templateService.off('templateUpdated', handleTemplateUpdated);
      templateService.off('templateDeleted', handleTemplateDeleted);
      templateService.off('templateUsed', handleTemplateUsed);
      templateService.off('templateRated', handleTemplateRated);
    };
  }, [onNotification]);

  // Update filtered templates when templates or filter changes
  useEffect(() => {
    const filtered = templateService.getFilteredTemplates(currentFilter);
    setFilteredTemplates(filtered);
  }, [templates, currentFilter]);

  // Template Management
  const createTemplate = useCallback(async (data: TemplateCreationData, elements: CanvasElement[], viewport: { x: number; y: number; zoom: number }): Promise<Template> => {
    setIsLoading(true);
    try {
      const template = templateService.createTemplate(data, elements, currentUser, viewport);
      return template;
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  const updateTemplate = useCallback(async (templateId: string, updates: Partial<Template>): Promise<boolean> => {
    setIsLoading(true);
    try {
      return templateService.updateTemplate(templateId, updates);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteTemplate = useCallback(async (templateId: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      return templateService.deleteTemplate(templateId);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const useTemplate = useCallback(async (templateId: string): Promise<CanvasElement[]> => {
    setIsLoading(true);
    try {
      const elements = templateService.useTemplate(templateId, currentUser.id);
      
      // Update popular and recent templates
      setPopularTemplates(templateService.getPopularTemplates(8));
      setRecommendedTemplates(templateService.getRecommendedTemplates(currentUser.id, 6));
      
      return elements;
    } finally {
      setIsLoading(false);
    }
  }, [currentUser.id]);

  const rateTemplate = useCallback(async (templateId: string, rating: number): Promise<boolean> => {
    setIsLoading(true);
    try {
      return templateService.rateTemplate(templateId, rating, currentUser.id);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser.id]);

  // Filtering and Search
  const applyFilter = useCallback((filter: TemplateFilter) => {
    setCurrentFilter(filter);
  }, []);

  const clearFilter = useCallback(() => {
    setCurrentFilter({});
  }, []);

  const searchTemplates = useCallback((query: string) => {
    if (!query.trim()) {
      setCurrentFilter({});
    } else {
      setCurrentFilter({ searchQuery: query });
    }
  }, []);

  const getTemplatesByCategory = useCallback((category: TemplateCategory): Template[] => {
    return templateService.getTemplatesByCategory(category);
  }, []);

  // Utility Functions
  const refreshTemplates = useCallback(() => {
    const allTemplates = templateService.getAllTemplates();
    setTemplates(allTemplates);
    setPopularTemplates(templateService.getPopularTemplates(8));
    setRecentTemplates(templateService.getRecentTemplates(8));
    setRecommendedTemplates(templateService.getRecommendedTemplates(currentUser.id, 6));
    setStats(templateService.getTemplateStats());
  }, [currentUser.id]);

  const exportTemplate = useCallback((template: Template): string => {
    const exportData = {
      template,
      exportedAt: new Date().toISOString(),
      exportedBy: currentUser.id,
      version: '1.0'
    };
    return JSON.stringify(exportData, null, 2);
  }, [currentUser.id]);

  const importTemplate = useCallback(async (templateData: string): Promise<Template | null> => {
    setIsLoading(true);
    try {
      const data = JSON.parse(templateData);
      if (!data.template) throw new Error('Invalid template data');

      const importedTemplate = data.template as Template;
      
      // Create new template with imported data
      const newTemplate = templateService.createTemplate({
        name: `${importedTemplate.name} (Imported)`,
        description: importedTemplate.description,
        category: importedTemplate.category,
        tags: importedTemplate.tags,
        isPublic: false,
        metadata: importedTemplate.metadata
      }, importedTemplate.elements, currentUser, importedTemplate.viewport);

      return newTemplate;
    } catch {
      onNotification?.('Failed to import template', 'error');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, onNotification]);

  return {
    // State
    templates,
    filteredTemplates,
    popularTemplates,
    recentTemplates,
    recommendedTemplates,
    isLoading,
    stats,

    // Template Management
    createTemplate,
    updateTemplate,
    deleteTemplate,
    useTemplate,
    rateTemplate,

    // Filtering and Search
    applyFilter,
    clearFilter,
    searchTemplates,
    getTemplatesByCategory,

    // Utility Functions
    refreshTemplates,
    exportTemplate,
    importTemplate
  };
};