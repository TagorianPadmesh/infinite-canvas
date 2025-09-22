/**
 * Integration Types
 * Defines interfaces for third-party service integrations
 */

import { CanvasElement } from './canvas';

// Integration Service Types
export type IntegrationService = 
  | 'notion'
  | 'trello'
  | 'slack'
  | 'google-drive'
  | 'dropbox'
  | 'microsoft-teams'
  | 'asana'
  | 'jira'
  | 'github'
  | 'discord';

export type IntegrationCategory = 
  | 'productivity'
  | 'cloud-storage'
  | 'communication'
  | 'project-management'
  | 'development';

// Base Integration Interface
export interface Integration {
  id: string;
  service: IntegrationService;
  category: IntegrationCategory;
  name: string;
  description: string;
  icon: string;
  isConnected: boolean;
  isConfigured: boolean;
  lastSyncDate?: Date;
  connectionData?: IntegrationConnectionData;
  settings: IntegrationSettings;
}

// Connection Data
export interface IntegrationConnectionData {
  accessToken?: string;
  refreshToken?: string;
  userId?: string;
  workspaceId?: string;
  teamId?: string;
  channelId?: string;
  expiresAt?: Date;
  scopes?: string[];
}

// Integration Settings
export interface IntegrationSettings {
  autoSync: boolean;
  syncInterval: number; // in minutes
  syncDirection: 'import' | 'export' | 'bidirectional';
  notifications: {
    onSync: boolean;
    onError: boolean;
    onSuccess: boolean;
  };
  [key: string]: unknown; // Service-specific settings
}

// Sync Operations
export interface SyncOperation {
  id: string;
  integrationId: string;
  type: 'import' | 'export';
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt: Date;
  completedAt?: Date;
  progress: number; // 0-100
  itemsTotal: number;
  itemsProcessed: number;
  errors: SyncError[];
  result?: SyncResult;
}

export interface SyncError {
  id: string;
  message: string;
  code: string;
  item?: string;
  timestamp: Date;
}

export interface SyncResult {
  itemsImported: number;
  itemsExported: number;
  itemsUpdated: number;
  itemsSkipped: number;
  elementsCreated: CanvasElement[];
  warnings: string[];
}

// Service-Specific Data Types

// Notion
export interface NotionPage {
  id: string;
  title: string;
  url: string;
  lastModified: Date;
  properties: Record<string, unknown>;
  content?: NotionBlock[];
}

export interface NotionBlock {
  id: string;
  type: 'paragraph' | 'heading_1' | 'heading_2' | 'heading_3' | 'bulleted_list_item' | 'numbered_list_item' | 'to_do' | 'toggle' | 'child_page';
  content: string;
  children?: NotionBlock[];
}

// Trello
export interface TrelloBoard {
  id: string;
  name: string;
  url: string;
  lists: TrelloList[];
}

export interface TrelloList {
  id: string;
  name: string;
  cards: TrelloCard[];
}

export interface TrelloCard {
  id: string;
  name: string;
  description: string;
  url: string;
  labels: TrelloLabel[];
  members: TrelloMember[];
  dueDate?: Date;
  checklist?: TrelloChecklistItem[];
}

export interface TrelloLabel {
  id: string;
  name: string;
  color: string;
}

export interface TrelloMember {
  id: string;
  fullName: string;
  username: string;
  avatar?: string;
}

export interface TrelloChecklistItem {
  id: string;
  name: string;
  state: 'complete' | 'incomplete';
}

// Slack
export interface SlackMessage {
  id: string;
  text: string;
  user: string;
  timestamp: Date;
  channel: string;
  thread?: string;
  reactions?: SlackReaction[];
  attachments?: SlackAttachment[];
}

export interface SlackReaction {
  name: string;
  count: number;
  users: string[];
}

export interface SlackAttachment {
  title?: string;
  text?: string;
  imageUrl?: string;
  url?: string;
}

export interface SlackChannel {
  id: string;
  name: string;
  topic?: string;
  purpose?: string;
  memberCount: number;
}

// Cloud Storage
export interface CloudFile {
  id: string;
  name: string;
  path: string;
  size: number;
  mimeType: string;
  modifiedTime: Date;
  webViewLink?: string;
  downloadUrl?: string;
  thumbnailUrl?: string;
  isFolder: boolean;
  parentId?: string;
}

// Integration Events
export type IntegrationEvent = 
  | 'connection-established'
  | 'connection-lost'
  | 'sync-started'
  | 'sync-completed'
  | 'sync-failed'
  | 'data-imported'
  | 'data-exported'
  | 'error-occurred';

export interface IntegrationEventData {
  integrationId: string;
  event: IntegrationEvent;
  timestamp: Date;
  data?: unknown;
  error?: string;
}

// Integration Filters
export interface IntegrationFilter {
  services?: IntegrationService[];
  categories?: IntegrationCategory[];
  connected?: boolean;
  configured?: boolean;
  hasErrors?: boolean;
}

// Export/Import Formats
export interface ExportOptions {
  format: 'json' | 'markdown' | 'csv' | 'pdf';
  includeComments: boolean;
  includeMetadata: boolean;
  includeImages: boolean;
  template?: string;
}

export interface ImportOptions {
  createElements: boolean;
  preserveStructure: boolean;
  autoPosition: boolean;
  mergeWithExisting: boolean;
  conflictResolution: 'skip' | 'replace' | 'append';
}

// Available Integrations Configuration
export const INTEGRATION_CONFIGS: Record<IntegrationService, {
  name: string;
  category: IntegrationCategory;
  description: string;
  icon: string;
  authType: 'oauth2' | 'api-key' | 'webhook';
  capabilities: string[];
  documentationUrl: string;
  setupInstructions: string[];
}> = {
  notion: {
    name: 'Notion',
    category: 'productivity',
    description: 'Import pages and databases from Notion workspaces',
    icon: '📄',
    authType: 'oauth2',
    capabilities: ['import', 'export', 'bidirectional-sync', 'real-time-updates'],
    documentationUrl: 'https://developers.notion.com/',
    setupInstructions: [
      'Create a Notion integration in your workspace',
      'Copy the integration token',
      'Grant access to specific pages or databases',
      'Configure sync preferences'
    ]
  },
  trello: {
    name: 'Trello',
    category: 'project-management',
    description: 'Sync boards, lists, and cards with mind map elements',
    icon: '📋',
    authType: 'oauth2',
    capabilities: ['import', 'export', 'bidirectional-sync'],
    documentationUrl: 'https://developer.atlassian.com/cloud/trello/',
    setupInstructions: [
      'Authorize with your Trello account',
      'Select boards to sync',
      'Map Trello lists to mind map branches',
      'Configure card import settings'
    ]
  },
  slack: {
    name: 'Slack',
    category: 'communication',
    description: 'Share mind maps and collaborate through Slack channels',
    icon: '💬',
    authType: 'oauth2',
    capabilities: ['export', 'notifications', 'collaboration'],
    documentationUrl: 'https://api.slack.com/',
    setupInstructions: [
      'Install the mind map app in your Slack workspace',
      'Configure channel permissions',
      'Set up notification preferences',
      'Test sharing functionality'
    ]
  },
  'google-drive': {
    name: 'Google Drive',
    category: 'cloud-storage',
    description: 'Save and sync mind maps with Google Drive',
    icon: '💾',
    authType: 'oauth2',
    capabilities: ['import', 'export', 'auto-backup', 'version-history'],
    documentationUrl: 'https://developers.google.com/drive',
    setupInstructions: [
      'Authorize with your Google account',
      'Choose a folder for mind map storage',
      'Configure automatic backup settings',
      'Set up sharing permissions'
    ]
  },
  dropbox: {
    name: 'Dropbox',
    category: 'cloud-storage',
    description: 'Backup and share mind maps through Dropbox',
    icon: '📦',
    authType: 'oauth2',
    capabilities: ['import', 'export', 'auto-backup', 'file-sharing'],
    documentationUrl: 'https://www.dropbox.com/developers',
    setupInstructions: [
      'Connect your Dropbox account',
      'Select backup folder location',
      'Configure sync frequency',
      'Set up shared folder permissions'
    ]
  },
  'microsoft-teams': {
    name: 'Microsoft Teams',
    category: 'communication',
    description: 'Collaborate on mind maps within Teams channels',
    icon: '👥',
    authType: 'oauth2',
    capabilities: ['export', 'collaboration', 'notifications', 'meetings-integration'],
    documentationUrl: 'https://docs.microsoft.com/en-us/microsoftteams/',
    setupInstructions: [
      'Install the mind map app in Teams',
      'Configure team and channel access',
      'Set up meeting integration',
      'Configure notification settings'
    ]
  },
  asana: {
    name: 'Asana',
    category: 'project-management',
    description: 'Import projects and tasks from Asana workspaces',
    icon: '✅',
    authType: 'oauth2',
    capabilities: ['import', 'export', 'task-sync'],
    documentationUrl: 'https://developers.asana.com/',
    setupInstructions: [
      'Authorize with your Asana account',
      'Select projects to import',
      'Map tasks to mind map elements',
      'Configure update frequency'
    ]
  },
  jira: {
    name: 'Jira',
    category: 'project-management',
    description: 'Visualize Jira issues and epics in mind map format',
    icon: '🔷',
    authType: 'oauth2',
    capabilities: ['import', 'export', 'issue-tracking'],
    documentationUrl: 'https://developer.atlassian.com/cloud/jira/',
    setupInstructions: [
      'Connect to your Jira instance',
      'Configure project access',
      'Map issue types to elements',
      'Set up status synchronization'
    ]
  },
  github: {
    name: 'GitHub',
    category: 'development',
    description: 'Import repository structure and issues for project visualization',
    icon: '🐙',
    authType: 'oauth2',
    capabilities: ['import', 'repository-mapping', 'issue-import'],
    documentationUrl: 'https://docs.github.com/en/rest',
    setupInstructions: [
      'Authorize with your GitHub account',
      'Select repositories to map',
      'Configure branch and issue import',
      'Set up webhook notifications'
    ]
  },
  discord: {
    name: 'Discord',
    category: 'communication',
    description: 'Share mind maps and collaborate in Discord servers',
    icon: '🎮',
    authType: 'webhook',
    capabilities: ['export', 'notifications', 'community-sharing'],
    documentationUrl: 'https://discord.com/developers/docs',
    setupInstructions: [
      'Create a webhook in your Discord server',
      'Configure sharing permissions',
      'Set up notification channels',
      'Test mind map sharing'
    ]
  }
};