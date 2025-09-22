/**
 * Text-to-Chart Modal - Advanced interface for converting natural language to visual charts
 * Provides real-time preview and chart type suggestions with proper scrolling
 */

import React, { useState, useEffect } from 'react';
import { CanvasElement } from '../../types/canvas';
import AIService, { AIAnalysisResult } from '../../services/aiService';

interface TextToChartModalProps {
  onClose: () => void;
  onCreateChart: (elements: CanvasElement[]) => void;
  viewport: { x: number; y: number; zoom: number };
}

const EXAMPLE_PROMPTS = [
  {
    title: "Software Development Lifecycle",
    text: "Planning phase\nRequirements gathering\nDesign and architecture\nImplementation\nTesting\nDeployment\nMaintenance"
  },
  {
    title: "Marketing Strategy",
    text: "Market research\nTarget audience analysis\nBrand positioning\nContent strategy\nChannel selection\nCampaign execution\nPerformance tracking"
  },
  {
    title: "Project Management",
    text: "Project initiation\nScope definition\nTask breakdown\nResource allocation\nExecution monitoring\nQuality control\nProject closure"
  }
];

export const TextToChartModal: React.FC<TextToChartModalProps> = ({
  onClose,
  onCreateChart,
  viewport
}) => {
  const [inputText, setInputText] = useState('');
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedExample, setSelectedExample] = useState<number | null>(null);
  const aiService = AIService.getInstance();

  // Analyze text when input changes (with debouncing)
  useEffect(() => {
    if (!inputText.trim()) {
      setAnalysis(null);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setIsAnalyzing(true);
      try {
        const result = await aiService.analyzeTextForChart(inputText);
        setAnalysis(result);
      } catch (error) {
        console.error('Analysis failed:', error);
      } finally {
        setIsAnalyzing(false);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [inputText, aiService]);

  const handleExampleClick = (index: number) => {
    const example = EXAMPLE_PROMPTS[index];
    setInputText(example.text);
    setSelectedExample(index);
  };

  const handleGenerate = () => {
    if (analysis && analysis.elements.length > 0) {
      onCreateChart(analysis.elements);
      onClose();
      setInputText('');
      setAnalysis(null);
      setSelectedExample(null);
    }
  };

  const getChartTypeIcon = (type: string) => {
    switch (type) {
      case 'flowchart': return '📊';
      case 'mindmap': return '🧠';
      case 'timeline': return '⏰';
      case 'swot': return '📋';
      case 'venn': return '⭕';
      case 'kanban': return '📌';
      default: return '📈';
    }
  };

  const getChartTypeDescription = (type: string) => {
    switch (type) {
      case 'flowchart': return 'Process flow with decision points';
      case 'mindmap': return 'Hierarchical concept visualization';
      case 'timeline': return 'Chronological sequence of events';
      case 'swot': return 'Strategic analysis framework';
      case 'venn': return 'Set relationships and overlaps';
      case 'kanban': return 'Task management board';
      default: return 'Basic chart layout';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 flex-shrink-0">
          <div>
            <h2 className="text-xl font-bold text-white">✨ Text to Chart Generator</h2>
            <p className="text-gray-400 text-sm mt-1">
              Describe your process or ideas, and I'll create a visual chart for you
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Left Panel - Input */}
          <div className="w-1/2 p-6 border-r border-gray-700 flex flex-col overflow-hidden">
            <div className="flex flex-col h-full">
              <div className="mb-4 flex-shrink-0">
                <label className="block text-white text-sm font-medium mb-2">
                  Describe your chart content:
                </label>
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Describe your process, workflow, or ideas here. For example:&#10;&#10;• List steps in a process&#10;• Describe a workflow&#10;• Outline project phases&#10;• Brainstorm concepts"
                  className="w-full h-32 bg-gray-800 text-white p-4 rounded border border-gray-600 focus:border-purple-500 focus:outline-none resize-none"
                />
              </div>

              {/* Example Prompts */}
              <div className="mb-4 flex-shrink-0">
                <h3 className="text-white text-sm font-medium mb-2">💡 Example prompts:</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
                  {EXAMPLE_PROMPTS.map((example, index) => (
                    <button
                      key={index}
                      onClick={() => handleExampleClick(index)}
                      className={`w-full text-left p-3 rounded border transition-colors ${
                        selectedExample === index
                          ? 'border-purple-500 bg-purple-900/30'
                          : 'border-gray-600 bg-gray-800 hover:bg-gray-700'
                      }`}
                    >
                      <div className="text-white text-sm font-medium">{example.title}</div>
                      <div className="text-gray-400 text-xs mt-1 line-clamp-2">
                        {example.text.split('\n').slice(0, 2).join(', ')}...
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Analysis Status */}
              {isAnalyzing && (
                <div className="flex items-center space-x-2 text-purple-400 flex-shrink-0">
                  <div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-sm">Analyzing your text...</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Preview */}
          <div className="w-1/2 p-6 flex flex-col overflow-hidden">
            <h3 className="text-white text-sm font-medium mb-4 flex-shrink-0">📊 Chart Preview</h3>
            
            {analysis ? (
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Chart Type Detection */}
                <div className="mb-4 p-4 bg-gray-800 rounded border border-gray-600 flex-shrink-0">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="text-2xl">{getChartTypeIcon(analysis.chartType)}</span>
                    <div>
                      <div className="text-white font-medium capitalize">
                        {analysis.chartType} Chart
                      </div>
                      <div className="text-gray-400 text-sm">
                        {getChartTypeDescription(analysis.chartType)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-xs text-gray-400">Confidence:</div>
                    <div className="flex-1 bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${analysis.confidence * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-white">
                      {Math.round(analysis.confidence * 100)}%
                    </div>
                  </div>
                </div>

                {/* Elements Preview */}
                <div className="flex-1 bg-gray-800 rounded border border-gray-600 p-4 overflow-hidden flex flex-col">
                  <div className="text-white text-sm font-medium mb-3 flex-shrink-0">
                    Elements to be created: {analysis.elements.length}
                  </div>
                  <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-700 space-y-2 pr-2">
                    {analysis.elements.map((element, index) => (
                      <div key={index} className="flex items-center space-x-3 p-2 bg-gray-700 rounded">
                        <div className="w-8 h-8 rounded flex items-center justify-center text-xs flex-shrink-0" style={{
                          backgroundColor: element.type === 'text' ? '#3b82f6' : 
                                         element.type === 'rectangle' ? '#10b981' : 
                                         element.type === 'circle' ? '#f59e0b' : '#8b5cf6'
                        }}>
                          {element.type === 'text' ? 'T' : 
                           element.type === 'rectangle' ? '□' : 
                           element.type === 'circle' ? '○' : '◇'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-white text-sm truncate">
                            {element.type === 'text' && 'data' in element && typeof element.data === 'object' && element.data && 'content' in element.data ? 
                              (element.data.content as string).substring(0, 30) + ((element.data.content as string).length > 30 ? '...' : '') :
                              `${element.type} element`}
                          </div>
                          <div className="text-gray-400 text-xs">
                            {element.type} at ({Math.round(element.position.x)}, {Math.round(element.position.y)})
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Generate Button */}
                <button
                  onClick={handleGenerate}
                  className="mt-4 w-full bg-purple-600 hover:bg-purple-700 text-white py-3 px-4 rounded font-medium transition-colors flex-shrink-0"
                >
                  🚀 Generate Chart ({analysis.elements.length} elements)
                </button>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <div className="text-6xl mb-4">📝</div>
                  <div className="text-lg mb-2">Start typing to see preview</div>
                  <div className="text-sm">
                    I'll analyze your text and suggest the best chart type
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TextToChartModal;