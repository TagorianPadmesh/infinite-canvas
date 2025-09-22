import { useState, useCallback } from 'react';
import { Command, HistoryState } from '../types/commands';

const MAX_HISTORY_SIZE = 50;

export const useCommandHistory = () => {
  const [history, setHistory] = useState<HistoryState>({
    commands: [],
    currentIndex: -1,
  });

  const executeCommand = useCallback((command: Command) => {
    // Execute the command
    command.execute();
    
    // Add to history
    setHistory(prev => {
      const newCommands = [...prev.commands.slice(0, prev.currentIndex + 1), command];
      
      // Limit history size
      if (newCommands.length > MAX_HISTORY_SIZE) {
        newCommands.shift();
      }
      
      return {
        commands: newCommands,
        currentIndex: newCommands.length - 1,
      };
    });
  }, []);

  const undo = useCallback(() => {
    setHistory(prev => {
      if (prev.currentIndex >= 0) {
        const command = prev.commands[prev.currentIndex];
        command.undo();
        
        return {
          ...prev,
          currentIndex: prev.currentIndex - 1,
        };
      }
      return prev;
    });
  }, []);

  const redo = useCallback(() => {
    setHistory(prev => {
      if (prev.currentIndex < prev.commands.length - 1) {
        const command = prev.commands[prev.currentIndex + 1];
        command.execute();
        
        return {
          ...prev,
          currentIndex: prev.currentIndex + 1,
        };
      }
      return prev;
    });
  }, []);

  const canUndo = history.currentIndex >= 0;
  const canRedo = history.currentIndex < history.commands.length - 1;

  const clearHistory = useCallback(() => {
    setHistory({
      commands: [],
      currentIndex: -1,
    });
  }, []);

  return {
    executeCommand,
    undo,
    redo,
    canUndo,
    canRedo,
    clearHistory,
    history,
  };
};