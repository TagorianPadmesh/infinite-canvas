/**
 * Knowledge Management Hook
 * Provides state management for bi-directional linking, notes, tags, and knowledge graph
 */

import { useState, useEffect, useCallback } from 'react';
import { knowledgeService } from '../services/knowledgeService';
import { 
  KnowledgeLink, 
  ConnectedNote, 
  Tag, 
  TaggedElement, 
  KnowledgeGraph,
  SearchResult,
  KnowledgeFilter,
  KnowledgeInsight
} from '../types/knowledge';
import { CanvasElement } from '../types/canvas';
import { User } from '../types/collaboration';

interface UseKnowledgeProps {
  currentUser: User;
  elements: CanvasElement[];
  onNotification?: (message: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

interface UseKnowledgeReturn {
  // State
  links: KnowledgeLink[];
  notes: ConnectedNote[];
  tags: Tag[];
  taggedElements: TaggedElement[];
  knowledgeGraph: KnowledgeGraph | null;
  searchResults: SearchResult[];
  insights: KnowledgeInsight[];
  isLoading: boolean;

  // Link Management
  createLink: (sourceElementId: string, targetElementId: string, type: KnowledgeLink['type'], label?: string) => Promise<KnowledgeLink>;
  deleteLink: (linkId: string) => Promise<boolean>;
  getLinksForElement: (elementId: string) => KnowledgeLink[];
  getBidirectionalLinks: (elementId: string) => { incoming: KnowledgeLink[], outgoing: KnowledgeLink[] };

  // Note Management
  createNote: (elementId: string, title: string, content: string, tags?: string[]) => Promise<ConnectedNote>;
  updateNote: (noteId: string, updates: Partial<ConnectedNote>) => Promise<boolean>;
  deleteNote: (noteId: string) => Promise<boolean>;
  getNotesForElement: (elementId: string) => ConnectedNote[];
  linkNotes: (noteId1: string, noteId2: string) => Promise<boolean>;

  // Tag Management
  createTag: (name: string, color: string, description?: string, category?: string) => Promise<Tag>;
  updateTag: (tagId: string, updates: Partial<Tag>) => Promise<boolean>;
  deleteTag: (tagId: string) => Promise<boolean>;
  tagElement: (elementId: string, tagIds: string[]) => Promise<boolean>;
  untagElement: (elementId: string, tagIds: string[]) => Promise<boolean>;
  getTagsForElement: (elementId: string) => Tag[];
  getElementsByTag: (tagId: string) => string[];

  // Knowledge Graph
  generateKnowledgeGraph: () => void;
  refreshKnowledgeGraph: () => void;

  // Search and Discovery
  search: (query: string, filter?: KnowledgeFilter) => void;
  clearSearch: () => void;
  generateInsights: () => void;

  // Utility Functions
  initializeDemoData: () => void;
  exportKnowledge: (format: 'json' | 'csv') => string;
}

export const useKnowledge = ({ currentUser, elements, onNotification }: UseKnowledgeProps): UseKnowledgeReturn => {
  const [links, setLinks] = useState<KnowledgeLink[]>([]);
  const [notes, setNotes] = useState<ConnectedNote[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [taggedElements, setTaggedElements] = useState<TaggedElement[]>([]);
  const [knowledgeGraph, setKnowledgeGraph] = useState<KnowledgeGraph | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [insights, setInsights] = useState<KnowledgeInsight[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize service event listeners
  useEffect(() => {
    const handleDataChanged = () => {
      setLinks(knowledgeService.getAllLinks());
      setNotes(knowledgeService.getAllNotes());
      setTags(knowledgeService.getAllTags());
      setTaggedElements(knowledgeService.getTaggedElements());
    };

    const handleLinkCreated = (link: unknown) => {
      const newLink = link as KnowledgeLink;
      setLinks(prev => [...prev, newLink]);
      onNotification?.('Link created successfully', 'success');
    };

    const handleLinkDeleted = (link: unknown) => {
      const deletedLink = link as KnowledgeLink;
      setLinks(prev => prev.filter(l => l.id !== deletedLink.id));
      onNotification?.('Link deleted', 'info');
    };

    const handleNoteCreated = (note: unknown) => {
      const newNote = note as ConnectedNote;
      setNotes(prev => [...prev, newNote]);
      onNotification?.('Note created successfully', 'success');
    };

    const handleNoteUpdated = (note: unknown) => {
      const updatedNote = note as ConnectedNote;
      setNotes(prev => prev.map(n => n.id === updatedNote.id ? updatedNote : n));
      onNotification?.('Note updated', 'success');
    };

    const handleNoteDeleted = (note: unknown) => {
      const deletedNote = note as ConnectedNote;
      setNotes(prev => prev.filter(n => n.id !== deletedNote.id));
      onNotification?.('Note deleted', 'info');
    };

    const handleTagCreated = (tag: unknown) => {
      const newTag = tag as Tag;
      setTags(prev => [...prev, newTag]);
      onNotification?.('Tag created successfully', 'success');
    };

    const handleTagUpdated = (tag: unknown) => {
      const updatedTag = tag as Tag;
      setTags(prev => prev.map(t => t.id === updatedTag.id ? updatedTag : t));
      onNotification?.('Tag updated', 'success');
    };

    const handleTagDeleted = (tag: unknown) => {
      const deletedTag = tag as Tag;
      setTags(prev => prev.filter(t => t.id !== deletedTag.id));
      onNotification?.('Tag deleted', 'info');
    };

    const handleElementTagged = () => {
      setTaggedElements(knowledgeService.getTaggedElements());
      onNotification?.('Element tagged', 'success');
    };

    const handleElementUntagged = () => {
      setTaggedElements(knowledgeService.getTaggedElements());
      onNotification?.('Tag removed from element', 'info');
    };

    // Register event listeners
    knowledgeService.on('dataChanged', handleDataChanged);
    knowledgeService.on('linkCreated', handleLinkCreated);
    knowledgeService.on('linkDeleted', handleLinkDeleted);
    knowledgeService.on('noteCreated', handleNoteCreated);
    knowledgeService.on('noteUpdated', handleNoteUpdated);
    knowledgeService.on('noteDeleted', handleNoteDeleted);
    knowledgeService.on('tagCreated', handleTagCreated);
    knowledgeService.on('tagUpdated', handleTagUpdated);
    knowledgeService.on('tagDeleted', handleTagDeleted);
    knowledgeService.on('elementTagged', handleElementTagged);
    knowledgeService.on('elementUntagged', handleElementUntagged);

    // Cleanup
    return () => {
      knowledgeService.off('dataChanged', handleDataChanged);
      knowledgeService.off('linkCreated', handleLinkCreated);
      knowledgeService.off('linkDeleted', handleLinkDeleted);
      knowledgeService.off('noteCreated', handleNoteCreated);
      knowledgeService.off('noteUpdated', handleNoteUpdated);
      knowledgeService.off('noteDeleted', handleNoteDeleted);
      knowledgeService.off('tagCreated', handleTagCreated);
      knowledgeService.off('tagUpdated', handleTagUpdated);
      knowledgeService.off('tagDeleted', handleTagDeleted);
      knowledgeService.off('elementTagged', handleElementTagged);
      knowledgeService.off('elementUntagged', handleElementUntagged);
    };
  }, [onNotification]);

  // Auto-generate knowledge graph when data changes
  useEffect(() => {
    if (elements.length > 0 && (links.length > 0 || notes.length > 0 || tags.length > 0)) {
      const graph = knowledgeService.generateKnowledgeGraph(elements);
      setKnowledgeGraph(graph);
    }
  }, [elements, links, notes, tags]);

  // Auto-generate insights when elements change
  useEffect(() => {
    if (elements.length > 0) {
      const newInsights = knowledgeService.generateInsights(elements);
      setInsights(newInsights);
    }
  }, [elements, links]);

  // Link Management
  const createLink = useCallback(async (sourceElementId: string, targetElementId: string, type: KnowledgeLink['type'], label?: string): Promise<KnowledgeLink> => {
    setIsLoading(true);
    try {
      const link = knowledgeService.createLink(sourceElementId, targetElementId, type, currentUser, label);
      return link;
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  const deleteLink = useCallback(async (linkId: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      return knowledgeService.deleteLink(linkId);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getLinksForElement = useCallback((elementId: string): KnowledgeLink[] => {
    return knowledgeService.getLinksForElement(elementId);
  }, []);

  const getBidirectionalLinks = useCallback((elementId: string): { incoming: KnowledgeLink[], outgoing: KnowledgeLink[] } => {
    return knowledgeService.getBidirectionalLinks(elementId);
  }, []);

  // Note Management
  const createNote = useCallback(async (elementId: string, title: string, content: string, tags: string[] = []): Promise<ConnectedNote> => {
    setIsLoading(true);
    try {
      const note = knowledgeService.createNote(elementId, title, content, currentUser, tags);
      return note;
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  const updateNote = useCallback(async (noteId: string, updates: Partial<ConnectedNote>): Promise<boolean> => {
    setIsLoading(true);
    try {
      return knowledgeService.updateNote(noteId, updates);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteNote = useCallback(async (noteId: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      return knowledgeService.deleteNote(noteId);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getNotesForElement = useCallback((elementId: string): ConnectedNote[] => {
    return knowledgeService.getNotesForElement(elementId);
  }, []);

  const linkNotes = useCallback(async (noteId1: string, noteId2: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      return knowledgeService.linkNotes(noteId1, noteId2);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Tag Management
  const createTag = useCallback(async (name: string, color: string, description?: string, category?: string): Promise<Tag> => {
    setIsLoading(true);
    try {
      const tag = knowledgeService.createTag(name, color, description, category);
      return tag;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateTag = useCallback(async (tagId: string, updates: Partial<Tag>): Promise<boolean> => {
    setIsLoading(true);
    try {
      return knowledgeService.updateTag(tagId, updates);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteTag = useCallback(async (tagId: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      return knowledgeService.deleteTag(tagId);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const tagElement = useCallback(async (elementId: string, tagIds: string[]): Promise<boolean> => {
    setIsLoading(true);
    try {
      return knowledgeService.tagElement(elementId, tagIds, currentUser);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  const untagElement = useCallback(async (elementId: string, tagIds: string[]): Promise<boolean> => {
    setIsLoading(true);
    try {
      return knowledgeService.untagElement(elementId, tagIds);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getTagsForElement = useCallback((elementId: string): Tag[] => {
    return knowledgeService.getTagsForElement(elementId);
  }, []);

  const getElementsByTag = useCallback((tagId: string): string[] => {
    return knowledgeService.getElementsByTag(tagId);
  }, []);

  // Knowledge Graph
  const generateKnowledgeGraph = useCallback(() => {
    if (elements.length > 0) {
      const graph = knowledgeService.generateKnowledgeGraph(elements);
      setKnowledgeGraph(graph);
    }
  }, [elements]);

  const refreshKnowledgeGraph = useCallback(() => {
    generateKnowledgeGraph();
  }, [generateKnowledgeGraph]);

  // Search and Discovery
  const search = useCallback((query: string, filter?: KnowledgeFilter) => {
    const results = knowledgeService.search(query, filter);
    setSearchResults(results);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchResults([]);
  }, []);

  const generateInsights = useCallback(() => {
    if (elements.length > 0) {
      const newInsights = knowledgeService.generateInsights(elements);
      setInsights(newInsights);
    }
  }, [elements]);

  // Utility Functions
  const initializeDemoData = useCallback(() => {
    knowledgeService.initializeDemoData(elements, currentUser);
  }, [elements, currentUser]);

  const exportKnowledge = useCallback((format: 'json' | 'csv'): string => {
    const data = {
      links: knowledgeService.getAllLinks(),
      notes: knowledgeService.getAllNotes(),
      tags: knowledgeService.getAllTags(),
      taggedElements: knowledgeService.getTaggedElements(),
      graph: knowledgeGraph,
      insights,
      exportedAt: new Date().toISOString()
    };

    if (format === 'json') {
      return JSON.stringify(data, null, 2);
    } else {
      // Simple CSV export of notes
      const csvHeaders = 'ID,Title,Content,Element ID,Tags,Created At\n';
      const csvRows = notes.map(note => 
        `"${note.id}","${note.title}","${note.content.replace(/"/g, '""')}","${note.elementId}","${note.tags.join(';')}","${note.createdAt.toISOString()}"`
      ).join('\n');
      return csvHeaders + csvRows;
    }
  }, [knowledgeGraph, insights, notes]);

  return {
    // State
    links,
    notes,
    tags,
    taggedElements,
    knowledgeGraph,
    searchResults,
    insights,
    isLoading,

    // Link Management
    createLink,
    deleteLink,
    getLinksForElement,
    getBidirectionalLinks,

    // Note Management
    createNote,
    updateNote,
    deleteNote,
    getNotesForElement,
    linkNotes,

    // Tag Management
    createTag,
    updateTag,
    deleteTag,
    tagElement,
    untagElement,
    getTagsForElement,
    getElementsByTag,

    // Knowledge Graph
    generateKnowledgeGraph,
    refreshKnowledgeGraph,

    // Search and Discovery
    search,
    clearSearch,
    generateInsights,

    // Utility Functions
    initializeDemoData,
    exportKnowledge
  };
};