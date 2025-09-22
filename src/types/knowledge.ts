/**
 * Knowledge Management Types
 * Defines interfaces for bi-directional linking, notes, tags, and knowledge graphs
 */

export interface KnowledgeLink {
  id: string;
  sourceElementId: string;
  targetElementId: string;
  type: 'reference' | 'dependency' | 'similarity' | 'hierarchy' | 'custom';
  label?: string;
  strength: number; // 0-1, relevance/importance of the link
  createdAt: Date;
  createdBy: string;
  metadata?: Record<string, unknown>;
}

export interface ConnectedNote {
  id: string;
  elementId: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  isPublic: boolean;
  linkedNotes: string[]; // IDs of other connected notes
  attachments?: NoteAttachment[];
}

export interface NoteAttachment {
  id: string;
  name: string;
  type: 'image' | 'file' | 'url' | 'video';
  url: string;
  size?: number;
  uploadedAt: Date;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  description?: string;
  category?: string;
  usage: number; // How many elements use this tag
  createdAt: Date;
  isSystem?: boolean; // System tags vs user-created
}

export interface TaggedElement {
  elementId: string;
  tags: string[];
  addedAt: Date;
  addedBy: string;
}

export interface KnowledgeGraph {
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
  clusters: KnowledgeCluster[];
  metrics: GraphMetrics;
}

export interface KnowledgeNode {
  id: string;
  elementId: string;
  title: string;
  type: 'element' | 'note' | 'tag' | 'concept';
  position: { x: number; y: number };
  size: number;
  color: string;
  connections: number;
  importance: number; // 0-1 based on connections and usage
  metadata?: Record<string, unknown>;
}

export interface KnowledgeEdge {
  id: string;
  source: string;
  target: string;
  type: KnowledgeLink['type'];
  strength: number;
  label?: string;
  metadata?: Record<string, unknown>;
}

export interface KnowledgeCluster {
  id: string;
  nodes: string[];
  label: string;
  color: string;
  density: number;
  centralNode?: string;
}

export interface GraphMetrics {
  totalNodes: number;
  totalEdges: number;
  density: number;
  avgConnections: number;
  clusters: number;
  centralNodes: string[];
  isolatedNodes: string[];
}

export interface SearchResult {
  type: 'element' | 'note' | 'tag';
  id: string;
  title: string;
  content?: string;
  relevance: number;
  highlightedText?: string;
  tags?: string[];
  linkedElements?: string[];
}

export interface KnowledgeFilter {
  tags?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  authors?: string[];
  linkTypes?: KnowledgeLink['type'][];
  hasNotes?: boolean;
  hasAttachments?: boolean;
  minConnections?: number;
}

export interface KnowledgeInsight {
  type: 'isolated_elements' | 'highly_connected' | 'weak_clusters' | 'missing_links' | 'tag_suggestions';
  title: string;
  description: string;
  elements: string[];
  priority: 'low' | 'medium' | 'high';
  actionable: boolean;
  suggestions?: string[];
}

export interface KnowledgeExportOptions {
  format: 'json' | 'csv' | 'gexf' | 'cytoscape';
  includeNotes?: boolean;
  includeTags?: boolean;
  includeLinks?: boolean;
  filterBy?: KnowledgeFilter;
  maxDepth?: number;
}