/**
 * Knowledge Management Service
 * Handles bi-directional linking, connected notes, tagging, and knowledge graph generation
 */

import { 
  KnowledgeLink, 
  ConnectedNote, 
  Tag, 
  TaggedElement, 
  KnowledgeGraph,
  KnowledgeNode,
  KnowledgeEdge,
  KnowledgeCluster,
  SearchResult,
  KnowledgeFilter,
  KnowledgeInsight,
  GraphMetrics
} from '../types/knowledge';
import { CanvasElement } from '../types/canvas';
import { User } from '../types/collaboration';

class KnowledgeService {
  private links: KnowledgeLink[] = [];
  private notes: ConnectedNote[] = [];
  private tags: Tag[] = [];
  private taggedElements: TaggedElement[] = [];
  private eventListeners: Map<string, ((data: unknown) => void)[]> = new Map();

  // Demo data initialization
  initializeDemoData(elements: CanvasElement[], currentUser: User) {
    // Create demo tags
    this.tags = [
      {
        id: 'tag-1',
        name: 'Important',
        color: '#ef4444',
        description: 'High priority items',
        category: 'Priority',
        usage: 0,
        createdAt: new Date(),
        isSystem: true
      },
      {
        id: 'tag-2',
        name: 'Idea',
        color: '#8b5cf6',
        description: 'Creative concepts and brainstorming',
        category: 'Type',
        usage: 0,
        createdAt: new Date()
      },
      {
        id: 'tag-3',
        name: 'Project',
        color: '#06b6d4',
        description: 'Project-related elements',
        category: 'Type',
        usage: 0,
        createdAt: new Date()
      },
      {
        id: 'tag-4',
        name: 'Research',
        color: '#10b981',
        description: 'Research and analysis',
        category: 'Type',
        usage: 0,
        createdAt: new Date()
      }
    ];

    // Create demo notes for some elements
    if (elements.length > 0) {
      elements.slice(0, 2).forEach((element, index) => {
        const note: ConnectedNote = {
          id: `note-${index + 1}`,
          elementId: element.id,
          title: `Notes for ${element.type}`,
          content: `This is a detailed note about this ${element.type} element. It contains important information and observations.`,
          tags: ['tag-2', 'tag-4'],
          createdAt: new Date(Date.now() - Math.random() * 86400000 * 7),
          updatedAt: new Date(),
          createdBy: currentUser.id,
          isPublic: true,
          linkedNotes: []
        };
        this.notes.push(note);

        // Tag the element
        this.taggedElements.push({
          elementId: element.id,
          tags: ['tag-2', 'tag-4'],
          addedAt: new Date(),
          addedBy: currentUser.id
        });
      });

      // Create demo links between elements
      if (elements.length > 1) {
        for (let i = 0; i < Math.min(elements.length - 1, 3); i++) {
          const link: KnowledgeLink = {
            id: `link-${i + 1}`,
            sourceElementId: elements[i].id,
            targetElementId: elements[i + 1].id,
            type: i % 2 === 0 ? 'reference' : 'dependency',
            label: `Connected to ${elements[i + 1].type}`,
            strength: 0.7 + Math.random() * 0.3,
            createdAt: new Date(),
            createdBy: currentUser.id
          };
          this.links.push(link);
        }
      }
    }

    this.updateTagUsage();
    this.emit('dataChanged', { links: this.links, notes: this.notes, tags: this.tags });
  }

  // Link Management
  createLink(sourceElementId: string, targetElementId: string, type: KnowledgeLink['type'], currentUser: User, label?: string): KnowledgeLink {
    const link: KnowledgeLink = {
      id: `link-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      sourceElementId,
      targetElementId,
      type,
      label,
      strength: 0.8,
      createdAt: new Date(),
      createdBy: currentUser.id
    };

    this.links.push(link);
    this.emit('linkCreated', link);
    return link;
  }

  deleteLink(linkId: string): boolean {
    const index = this.links.findIndex(link => link.id === linkId);
    if (index === -1) return false;

    const link = this.links[index];
    this.links.splice(index, 1);
    this.emit('linkDeleted', link);
    return true;
  }

  getLinksForElement(elementId: string): KnowledgeLink[] {
    return this.links.filter(link => 
      link.sourceElementId === elementId || link.targetElementId === elementId
    );
  }

  getBidirectionalLinks(elementId: string): { incoming: KnowledgeLink[], outgoing: KnowledgeLink[] } {
    return {
      incoming: this.links.filter(link => link.targetElementId === elementId),
      outgoing: this.links.filter(link => link.sourceElementId === elementId)
    };
  }

  // Notes Management
  createNote(elementId: string, title: string, content: string, currentUser: User, tags: string[] = []): ConnectedNote {
    const note: ConnectedNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      elementId,
      title,
      content,
      tags,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: currentUser.id,
      isPublic: true,
      linkedNotes: []
    };

    this.notes.push(note);
    this.emit('noteCreated', note);
    return note;
  }

  updateNote(noteId: string, updates: Partial<ConnectedNote>): boolean {
    const noteIndex = this.notes.findIndex(note => note.id === noteId);
    if (noteIndex === -1) return false;

    this.notes[noteIndex] = {
      ...this.notes[noteIndex],
      ...updates,
      updatedAt: new Date()
    };

    this.emit('noteUpdated', this.notes[noteIndex]);
    return true;
  }

  deleteNote(noteId: string): boolean {
    const index = this.notes.findIndex(note => note.id === noteId);
    if (index === -1) return false;

    const note = this.notes[index];
    this.notes.splice(index, 1);
    this.emit('noteDeleted', note);
    return true;
  }

  getNotesForElement(elementId: string): ConnectedNote[] {
    return this.notes.filter(note => note.elementId === elementId);
  }

  linkNotes(noteId1: string, noteId2: string): boolean {
    const note1 = this.notes.find(note => note.id === noteId1);
    const note2 = this.notes.find(note => note.id === noteId2);

    if (!note1 || !note2) return false;

    if (!note1.linkedNotes.includes(noteId2)) {
      note1.linkedNotes.push(noteId2);
    }
    if (!note2.linkedNotes.includes(noteId1)) {
      note2.linkedNotes.push(noteId1);
    }

    this.emit('notesLinked', { note1: note1.id, note2: note2.id });
    return true;
  }

  // Tag Management
  createTag(name: string, color: string, description?: string, category?: string): Tag {
    const tag: Tag = {
      id: `tag-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      color,
      description,
      category,
      usage: 0,
      createdAt: new Date()
    };

    this.tags.push(tag);
    this.emit('tagCreated', tag);
    return tag;
  }

  updateTag(tagId: string, updates: Partial<Tag>): boolean {
    const tagIndex = this.tags.findIndex(tag => tag.id === tagId);
    if (tagIndex === -1) return false;

    this.tags[tagIndex] = { ...this.tags[tagIndex], ...updates };
    this.emit('tagUpdated', this.tags[tagIndex]);
    return true;
  }

  deleteTag(tagId: string): boolean {
    const index = this.tags.findIndex(tag => tag.id === tagId);
    if (index === -1) return false;

    const tag = this.tags[index];
    this.tags.splice(index, 1);

    // Remove tag from all elements and notes
    this.taggedElements = this.taggedElements.map(te => ({
      ...te,
      tags: te.tags.filter(t => t !== tagId)
    }));

    this.notes = this.notes.map(note => ({
      ...note,
      tags: note.tags.filter(t => t !== tagId)
    }));

    this.emit('tagDeleted', tag);
    return true;
  }

  tagElement(elementId: string, tagIds: string[], currentUser: User): boolean {
    const existingIndex = this.taggedElements.findIndex(te => te.elementId === elementId);
    
    if (existingIndex !== -1) {
      // Update existing tags
      const uniqueTags = Array.from(new Set([...this.taggedElements[existingIndex].tags, ...tagIds]));
      this.taggedElements[existingIndex] = {
        ...this.taggedElements[existingIndex],
        tags: uniqueTags
      };
    } else {
      // Create new tagged element
      this.taggedElements.push({
        elementId,
        tags: tagIds,
        addedAt: new Date(),
        addedBy: currentUser.id
      });
    }

    this.updateTagUsage();
    this.emit('elementTagged', { elementId, tagIds });
    return true;
  }

  untagElement(elementId: string, tagIds: string[]): boolean {
    const existingIndex = this.taggedElements.findIndex(te => te.elementId === elementId);
    if (existingIndex === -1) return false;

    this.taggedElements[existingIndex].tags = this.taggedElements[existingIndex].tags.filter(
      tagId => !tagIds.includes(tagId)
    );

    if (this.taggedElements[existingIndex].tags.length === 0) {
      this.taggedElements.splice(existingIndex, 1);
    }

    this.updateTagUsage();
    this.emit('elementUntagged', { elementId, tagIds });
    return true;
  }

  getTagsForElement(elementId: string): Tag[] {
    const taggedElement = this.taggedElements.find(te => te.elementId === elementId);
    if (!taggedElement) return [];

    return this.tags.filter(tag => taggedElement.tags.includes(tag.id));
  }

  getElementsByTag(tagId: string): string[] {
    return this.taggedElements
      .filter(te => te.tags.includes(tagId))
      .map(te => te.elementId);
  }

  private updateTagUsage(): void {
    this.tags.forEach(tag => {
      tag.usage = this.taggedElements.filter(te => te.tags.includes(tag.id)).length +
                  this.notes.filter(note => note.tags.includes(tag.id)).length;
    });
  }

  // Knowledge Graph Generation
  generateKnowledgeGraph(elements: CanvasElement[]): KnowledgeGraph {
    const nodes: KnowledgeNode[] = [];
    const edges: KnowledgeEdge[] = [];

    // Create nodes for elements
    elements.forEach(element => {
      const links = this.getLinksForElement(element.id);
      const tags = this.getTagsForElement(element.id);
      const notes = this.getNotesForElement(element.id);

      const node: KnowledgeNode = {
        id: element.id,
        elementId: element.id,
        title: element.type,
        type: 'element',
        position: element.position,
        size: Math.max(10, Math.min(50, links.length * 5 + notes.length * 3)),
        color: tags.length > 0 ? tags[0].color : '#6b7280',
        connections: links.length,
        importance: Math.min(1, (links.length * 0.3 + notes.length * 0.2 + tags.length * 0.1))
      };

      nodes.push(node);
    });

    // Create edges from links
    this.links.forEach(link => {
      const edge: KnowledgeEdge = {
        id: link.id,
        source: link.sourceElementId,
        target: link.targetElementId,
        type: link.type,
        strength: link.strength,
        label: link.label
      };

      edges.push(edge);
    });

    // Generate clusters
    const clusters = this.generateClusters(nodes, edges);

    // Calculate metrics
    const metrics = this.calculateGraphMetrics(nodes, edges);

    return {
      nodes,
      edges,
      clusters,
      metrics
    };
  }

  private generateClusters(nodes: KnowledgeNode[], edges: KnowledgeEdge[]): KnowledgeCluster[] {
    const clusters: KnowledgeCluster[] = [];
    const visited = new Set<string>();

    nodes.forEach(node => {
      if (visited.has(node.id)) return;

      const cluster = this.findConnectedNodes(node.id, nodes, edges, visited);
      if (cluster.length > 1) {
        clusters.push({
          id: `cluster-${clusters.length + 1}`,
          nodes: cluster,
          label: `Cluster ${clusters.length + 1}`,
          color: `hsl(${(clusters.length * 60) % 360}, 70%, 50%)`,
          density: this.calculateClusterDensity(cluster, edges)
        });
      }
    });

    return clusters;
  }

  private findConnectedNodes(nodeId: string, nodes: KnowledgeNode[], edges: KnowledgeEdge[], visited: Set<string>): string[] {
    const cluster = [nodeId];
    visited.add(nodeId);

    const connectedEdges = edges.filter(edge => 
      edge.source === nodeId || edge.target === nodeId
    );

    connectedEdges.forEach(edge => {
      const connectedNodeId = edge.source === nodeId ? edge.target : edge.source;
      if (!visited.has(connectedNodeId)) {
        cluster.push(...this.findConnectedNodes(connectedNodeId, nodes, edges, visited));
      }
    });

    return cluster;
  }

  private calculateClusterDensity(nodeIds: string[], edges: KnowledgeEdge[]): number {
    const clusterEdges = edges.filter(edge => 
      nodeIds.includes(edge.source) && nodeIds.includes(edge.target)
    );

    const possibleEdges = (nodeIds.length * (nodeIds.length - 1)) / 2;
    return possibleEdges > 0 ? clusterEdges.length / possibleEdges : 0;
  }

  private calculateGraphMetrics(nodes: KnowledgeNode[], edges: KnowledgeEdge[]): GraphMetrics {
    const totalNodes = nodes.length;
    const totalEdges = edges.length;
    const density = totalNodes > 1 ? (2 * totalEdges) / (totalNodes * (totalNodes - 1)) : 0;
    const avgConnections = totalNodes > 0 ? totalEdges / totalNodes : 0;

    const connectionCounts = new Map<string, number>();
    edges.forEach(edge => {
      connectionCounts.set(edge.source, (connectionCounts.get(edge.source) || 0) + 1);
      connectionCounts.set(edge.target, (connectionCounts.get(edge.target) || 0) + 1);
    });

    const centralNodes = Array.from(connectionCounts.entries())
      .filter(([, count]) => count > avgConnections * 1.5)
      .map(([nodeId]) => nodeId);

    const isolatedNodes = nodes
      .filter(node => !connectionCounts.has(node.id))
      .map(node => node.id);

    return {
      totalNodes,
      totalEdges,
      density,
      avgConnections,
      clusters: 0, // Will be updated when clusters are calculated
      centralNodes,
      isolatedNodes
    };
  }

  // Search and Discovery
  search(query: string, filter?: KnowledgeFilter): SearchResult[] {
    const results: SearchResult[] = [];
    const searchTerms = query.toLowerCase().split(' ');

    // Search notes
    this.notes.forEach(note => {
      let relevance = 0;
      const titleMatch = searchTerms.some(term => note.title.toLowerCase().includes(term));
      const contentMatch = searchTerms.some(term => note.content.toLowerCase().includes(term));

      if (titleMatch) relevance += 0.8;
      if (contentMatch) relevance += 0.6;

      if (relevance > 0 && this.matchesFilter(note, filter)) {
        results.push({
          type: 'note',
          id: note.id,
          title: note.title,
          content: note.content.substring(0, 200) + '...',
          relevance,
          tags: note.tags
        });
      }
    });

    // Search tags
    this.tags.forEach(tag => {
      let relevance = 0;
      const nameMatch = searchTerms.some(term => tag.name.toLowerCase().includes(term));
      const descMatch = tag.description && searchTerms.some(term => 
        tag.description!.toLowerCase().includes(term)
      );

      if (nameMatch) relevance += 0.9;
      if (descMatch) relevance += 0.5;

      if (relevance > 0) {
        results.push({
          type: 'tag',
          id: tag.id,
          title: tag.name,
          content: tag.description,
          relevance
        });
      }
    });

    return results.sort((a, b) => b.relevance - a.relevance);
  }

  private matchesFilter(note: ConnectedNote, filter?: KnowledgeFilter): boolean {
    if (!filter) return true;

    if (filter.tags && filter.tags.length > 0) {
      if (!filter.tags.some(tagId => note.tags.includes(tagId))) {
        return false;
      }
    }

    if (filter.dateRange) {
      if (note.createdAt < filter.dateRange.start || note.createdAt > filter.dateRange.end) {
        return false;
      }
    }

    if (filter.authors && filter.authors.length > 0) {
      if (!filter.authors.includes(note.createdBy)) {
        return false;
      }
    }

    return true;
  }

  // Insights and Analytics
  generateInsights(elements: CanvasElement[]): KnowledgeInsight[] {
    const insights: KnowledgeInsight[] = [];

    // Find isolated elements
    const connectedElementIds = new Set([
      ...this.links.map(link => link.sourceElementId),
      ...this.links.map(link => link.targetElementId)
    ]);

    const isolatedElements = elements
      .filter(element => !connectedElementIds.has(element.id))
      .map(element => element.id);

    if (isolatedElements.length > 0) {
      insights.push({
        type: 'isolated_elements',
        title: 'Isolated Elements Detected',
        description: `${isolatedElements.length} elements have no connections to other elements`,
        elements: isolatedElements,
        priority: 'medium',
        actionable: true,
        suggestions: ['Create connections to related elements', 'Add tags for better organization']
      });
    }

    // Find highly connected elements
    const connectionCounts = new Map<string, number>();
    this.links.forEach(link => {
      connectionCounts.set(link.sourceElementId, (connectionCounts.get(link.sourceElementId) || 0) + 1);
      connectionCounts.set(link.targetElementId, (connectionCounts.get(link.targetElementId) || 0) + 1);
    });

    const highlyConnected = Array.from(connectionCounts.entries())
      .filter(([, count]) => count > 5)
      .map(([elementId]) => elementId);

    if (highlyConnected.length > 0) {
      insights.push({
        type: 'highly_connected',
        title: 'Hub Elements Identified',
        description: `${highlyConnected.length} elements are highly connected and may be central concepts`,
        elements: highlyConnected,
        priority: 'low',
        actionable: false,
        suggestions: ['Consider breaking down complex hub elements', 'Add detailed notes to hub elements']
      });
    }

    return insights;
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

  // Getters
  getAllLinks(): KnowledgeLink[] {
    return [...this.links];
  }

  getAllNotes(): ConnectedNote[] {
    return [...this.notes];
  }

  getAllTags(): Tag[] {
    return [...this.tags];
  }

  getTaggedElements(): TaggedElement[] {
    return [...this.taggedElements];
  }
}

// Export singleton instance
export const knowledgeService = new KnowledgeService();
export default knowledgeService;