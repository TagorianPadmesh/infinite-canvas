/**
 * AI Service for intelligent canvas automation and suggestions
 * Provides text-to-chart generation, smart suggestions, and AI copilot functionality
 */

import { CanvasElement, Point, ShapeElement, TextElement } from '../types/canvas';
import { generateId } from '../utils/canvasUtils';

export interface AIAnalysisResult {
  chartType: 'flowchart' | 'mindmap' | 'venn' | 'timeline' | 'kanban' | 'swot';
  confidence: number;
  suggestedLayout: Point[];
  elements: CanvasElement[];
  connections?: { from: string; to: string }[];
}

export interface SmartSuggestion {
  type: 'layout' | 'connector' | 'grouping' | 'styling';
  title: string;
  description: string;
  action: () => void;
  confidence: number;
}

export class AIService {
  private static instance: AIService;
  
  static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  /**
   * Analyze text input and suggest appropriate chart type
   */
  async analyzeTextForChart(text: string): Promise<AIAnalysisResult> {
    // Simulate AI analysis with pattern matching
    const lowerText = text.toLowerCase();
    
    // Flowchart indicators
    const flowchartKeywords = ['process', 'step', 'flow', 'decision', 'if', 'then', 'else', 'workflow'];
    const flowchartScore = this.calculateKeywordScore(lowerText, flowchartKeywords);
    
    // Mind map indicators
    const mindmapKeywords = ['idea', 'brainstorm', 'concept', 'branch', 'thought', 'category'];
    const mindmapScore = this.calculateKeywordScore(lowerText, mindmapKeywords);
    
    // Timeline indicators
    const timelineKeywords = ['date', 'time', 'before', 'after', 'first', 'next', 'timeline', 'history'];
    const timelineScore = this.calculateKeywordScore(lowerText, timelineKeywords);
    
    // SWOT indicators
    const swotKeywords = ['strength', 'weakness', 'opportunity', 'threat', 'analysis', 'strategy'];
    const swotScore = this.calculateKeywordScore(lowerText, swotKeywords);
    
    // Determine best chart type
    const scores = [
      { type: 'flowchart' as const, score: flowchartScore },
      { type: 'mindmap' as const, score: mindmapScore },
      { type: 'timeline' as const, score: timelineScore },
      { type: 'swot' as const, score: swotScore },
    ];
    
    const bestMatch = scores.reduce((best, current) => 
      current.score > best.score ? current : best
    );
    
    // Generate elements based on detected type
    const elements = await this.generateChartElements(text, bestMatch.type);
    
    return {
      chartType: bestMatch.type,
      confidence: Math.min(bestMatch.score, 0.95),
      suggestedLayout: this.generateLayout(bestMatch.type, elements.length),
      elements,
      connections: this.generateConnections(bestMatch.type, elements)
    };
  }

  /**
   * Generate smart suggestions based on current canvas state
   */
  generateSmartSuggestions(elements: CanvasElement[]): SmartSuggestion[] {
    const suggestions: SmartSuggestion[] = [];
    
    // Layout suggestions
    if (elements.length > 3) {
      suggestions.push({
        type: 'layout',
        title: 'Auto-align elements',
        description: 'Organize elements in a grid layout',
        action: () => this.autoAlignElements(elements),
        confidence: 0.8
      });
    }
    
    // Grouping suggestions
    const textElements = elements.filter(el => el.type === 'text');
    if (textElements.length > 2) {
      suggestions.push({
        type: 'grouping',
        title: 'Group related notes',
        description: 'Automatically group similar text elements',
        action: () => this.autoGroupElements(textElements),
        confidence: 0.7
      });
    }
    
    // Connector suggestions
    const shapes = elements.filter(el => el.type === 'rectangle' || el.type === 'circle');
    if (shapes.length > 1) {
      suggestions.push({
        type: 'connector',
        title: 'Add connectors',
        description: 'Connect related elements with smart connectors',
        action: () => this.suggestConnectors(shapes),
        confidence: 0.75
      });
    }
    
    return suggestions.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Process natural language commands for the AI copilot
   */
  async processNaturalLanguageCommand(command: string, _currentElements: CanvasElement[]): Promise<{
    action: string;
    elements?: CanvasElement[];
    message: string;
  }> {
    const lowerCommand = command.toLowerCase();
    
    // Create commands
    if (lowerCommand.includes('create') || lowerCommand.includes('add')) {
      if (lowerCommand.includes('flowchart')) {
        const result = await this.generateFlowchart(command);
        return {
          action: 'add_elements',
          elements: result.elements,
          message: 'Created a flowchart based on your description.'
        };
      }
      
      if (lowerCommand.includes('mind map')) {
        const result = await this.generateMindMap(command);
        return {
          action: 'add_elements',
          elements: result.elements,
          message: 'Generated a mind map from your ideas.'
        };
      }
    }
    
    // Organization commands
    if (lowerCommand.includes('organize') || lowerCommand.includes('align')) {
      return {
        action: 'organize',
        message: 'Organized your elements for better visual flow.'
      };
    }
    
    // Styling commands
    if (lowerCommand.includes('style') || lowerCommand.includes('color')) {
      return {
        action: 'apply_style',
        message: 'Applied smart styling to improve visual hierarchy.'
      };
    }
    
    return {
      action: 'unknown',
      message: "I couldn't understand that command. Try asking me to create a flowchart, organize elements, or apply styling."
    };
  }

  private calculateKeywordScore(text: string, keywords: string[]): number {
    let score = 0;
    keywords.forEach(keyword => {
      if (text.includes(keyword)) {
        score += 1;
      }
    });
    return score / keywords.length;
  }

  private async generateChartElements(text: string, chartType: string): Promise<CanvasElement[]> {
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    
    switch (chartType) {
      case 'flowchart':
        return this.generateFlowchartElements(lines);
      case 'mindmap':
        return this.generateMindMapElements(lines);
      case 'timeline':
        return this.generateTimelineElements(lines);
      case 'swot':
        return this.generateSWOTElements(lines);
      default:
        return this.generateBasicElements(lines);
    }
  }

  private generateFlowchartElements(lines: string[]): CanvasElement[] {
    const elements: CanvasElement[] = [];
    
    lines.forEach((line, index) => {
      const isDecision = line.toLowerCase().includes('?') || line.toLowerCase().includes('if');
      
      const element: ShapeElement = {
        id: generateId(),
        type: isDecision ? 'circle' : 'rectangle',
        position: { x: 100 + (index % 3) * 200, y: 100 + Math.floor(index / 3) * 150 },
        data: {
          width: 150,
          height: isDecision ? 100 : 80,
          fillColor: isDecision ? 'rgba(255, 193, 7, 0.3)' : 'rgba(59, 130, 246, 0.3)',
          strokeColor: isDecision ? '#ffc107' : '#3b82f6',
          strokeWidth: 2
        }
      };
      
      elements.push(element);
      
      // Add text label
      const textElement: TextElement = {
        id: generateId(),
        type: 'text',
        position: { 
          x: element.position.x + 10, 
          y: element.position.y + element.data.height / 2 - 10 
        },
        data: {
          content: line.trim(),
          fontSize: 14,
          color: '#ffffff',
          width: element.data.width - 20,
          height: 20
        }
      };
      
      elements.push(textElement);
    });
    
    return elements;
  }

  private generateMindMapElements(lines: string[]): CanvasElement[] {
    const elements: CanvasElement[] = [];
    const centerX = 400;
    const centerY = 300;
    
    // Central topic
    if (lines.length > 0) {
      const centralElement: ShapeElement = {
        id: generateId(),
        type: 'circle',
        position: { x: centerX - 75, y: centerY - 50 },
        data: {
          width: 150,
          height: 100,
          fillColor: 'rgba(147, 51, 234, 0.3)',
          strokeColor: '#9333ea',
          strokeWidth: 3
        }
      };
      
      elements.push(centralElement);
      
      const centralText: TextElement = {
        id: generateId(),
        type: 'text',
        position: { x: centerX - 65, y: centerY - 10 },
        data: {
          content: lines[0],
          fontSize: 16,
          color: '#ffffff',
          width: 130,
          height: 20
        }
      };
      
      elements.push(centralText);
    }
    
    // Branch elements
    lines.slice(1).forEach((line, index) => {
      const angle = (index * 2 * Math.PI) / (lines.length - 1);
      const radius = 200;
      const x = centerX + Math.cos(angle) * radius - 60;
      const y = centerY + Math.sin(angle) * radius - 30;
      
      const branchElement: ShapeElement = {
        id: generateId(),
        type: 'rectangle',
        position: { x, y },
        data: {
          width: 120,
          height: 60,
          fillColor: 'rgba(34, 197, 94, 0.3)',
          strokeColor: '#22c55e',
          strokeWidth: 2
        }
      };
      
      elements.push(branchElement);
      
      const branchText: TextElement = {
        id: generateId(),
        type: 'text',
        position: { x: x + 10, y: y + 20 },
        data: {
          content: line.trim(),
          fontSize: 12,
          color: '#ffffff',
          width: 100,
          height: 20
        }
      };
      
      elements.push(branchText);
    });
    
    return elements;
  }

  private generateTimelineElements(lines: string[]): CanvasElement[] {
    const elements: CanvasElement[] = [];
    
    lines.forEach((line, index) => {
      const y = 200;
      const x = 100 + index * 200;
      
      // Timeline node
      const nodeElement: ShapeElement = {
        id: generateId(),
        type: 'circle',
        position: { x: x - 20, y: y - 20 },
        data: {
          width: 40,
          height: 40,
          fillColor: 'rgba(239, 68, 68, 0.8)',
          strokeColor: '#ef4444',
          strokeWidth: 2
        }
      };
      
      elements.push(nodeElement);
      
      // Timeline text
      const textElement: TextElement = {
        id: generateId(),
        type: 'text',
        position: { x: x - 75, y: y + 40 },
        data: {
          content: line.trim(),
          fontSize: 12,
          color: '#ffffff',
          width: 150,
          height: 40
        }
      };
      
      elements.push(textElement);
    });
    
    return elements;
  }

  private generateSWOTElements(_lines: string[]): CanvasElement[] {
    const elements: CanvasElement[] = [];
    const categories = ['Strengths', 'Weaknesses', 'Opportunities', 'Threats'];
    const colors = [
      'rgba(34, 197, 94, 0.3)',
      'rgba(239, 68, 68, 0.3)',
      'rgba(59, 130, 246, 0.3)',
      'rgba(245, 158, 11, 0.3)'
    ];
    
    categories.forEach((category, index) => {
      const x = 100 + (index % 2) * 300;
      const y = 100 + Math.floor(index / 2) * 200;
      
      const categoryElement: ShapeElement = {
        id: generateId(),
        type: 'rectangle',
        position: { x, y },
        data: {
          width: 250,
          height: 150,
          fillColor: colors[index],
          strokeColor: colors[index].replace('0.3', '1'),
          strokeWidth: 2
        }
      };
      
      elements.push(categoryElement);
      
      const headerText: TextElement = {
        id: generateId(),
        type: 'text',
        position: { x: x + 10, y: y + 10 },
        data: {
          content: category,
          fontSize: 16,
          color: '#ffffff',
          width: 230,
          height: 20
        }
      };
      
      elements.push(headerText);
    });
    
    return elements;
  }

  private generateBasicElements(lines: string[]): CanvasElement[] {
    return lines.map((line, index) => {
      const textElement: TextElement = {
        id: generateId(),
        type: 'text',
        position: { x: 100, y: 100 + index * 40 },
        data: {
          content: line.trim(),
          fontSize: 14,
          color: '#ffffff',
          width: 300,
          height: 30
        }
      };
      
      return textElement;
    });
  }

  private generateLayout(chartType: string, elementCount: number): Point[] {
    const layouts: Point[] = [];
    
    switch (chartType) {
      case 'flowchart':
        for (let i = 0; i < elementCount; i++) {
          layouts.push({
            x: 100 + (i % 3) * 200,
            y: 100 + Math.floor(i / 3) * 150
          });
        }
        break;
        
      case 'mindmap':
        layouts.push({ x: 400, y: 300 }); // Center
        for (let i = 1; i < elementCount; i++) {
          const angle = ((i - 1) * 2 * Math.PI) / (elementCount - 1);
          const radius = 200;
          layouts.push({
            x: 400 + Math.cos(angle) * radius,
            y: 300 + Math.sin(angle) * radius
          });
        }
        break;
        
      default:
        for (let i = 0; i < elementCount; i++) {
          layouts.push({ x: 100 + i * 150, y: 200 });
        }
    }
    
    return layouts;
  }

  private generateConnections(chartType: string, elements: CanvasElement[]): { from: string; to: string }[] {
    const connections: { from: string; to: string }[] = [];
    
    if (chartType === 'flowchart' && elements.length > 1) {
      for (let i = 0; i < elements.length - 1; i += 2) {
        if (elements[i + 2]) {
          connections.push({
            from: elements[i].id,
            to: elements[i + 2].id
          });
        }
      }
    }
    
    if (chartType === 'mindmap' && elements.length > 1) {
      const centerElement = elements[0];
      for (let i = 2; i < elements.length; i += 2) {
        connections.push({
          from: centerElement.id,
          to: elements[i].id
        });
      }
    }
    
    return connections;
  }

  private autoAlignElements(elements: CanvasElement[]): void {
    // Implementation for auto-alignment
    console.log('Auto-aligning elements', elements);
  }

  private autoGroupElements(elements: CanvasElement[]): void {
    // Implementation for auto-grouping
    console.log('Auto-grouping elements', elements);
  }

  private suggestConnectors(elements: CanvasElement[]): void {
    // Implementation for connector suggestions
    console.log('Suggesting connectors for', elements);
  }

  private async generateFlowchart(description: string): Promise<{ elements: CanvasElement[] }> {
    const lines = description.split('.').filter(line => line.trim().length > 0);
    return { elements: this.generateFlowchartElements(lines) };
  }

  private async generateMindMap(description: string): Promise<{ elements: CanvasElement[] }> {
    const lines = description.split(',').filter(line => line.trim().length > 0);
    return { elements: this.generateMindMapElements(lines) };
  }
}

export default AIService;