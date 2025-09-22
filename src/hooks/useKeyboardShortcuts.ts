import { useEffect } from 'react';
import { Tool } from '../types/canvas';

interface UseKeyboardShortcutsProps {
  onToolChange: (tool: Tool) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onResetCanvas: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onDelete?: () => void;
  onCopy?: () => void;
  onPaste?: () => void;
  onSelectAll?: () => void;
  onToggleGrid?: () => void;
  onToggleSnap?: () => void;
}

export const useKeyboardShortcuts = ({
  onToolChange,
  onZoomIn,
  onZoomOut,
  onResetView,
  onResetCanvas,
  onUndo,
  onRedo,
  onDelete,
  onCopy,
  onPaste,
  onSelectAll,
  onToggleGrid,
  onToggleSnap,
}: UseKeyboardShortcutsProps) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Prevent shortcuts when typing in input fields
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Handle Ctrl/Cmd combinations
      if (event.ctrlKey || event.metaKey) {
        switch (event.key.toLowerCase()) {
          case 'z':
            event.preventDefault();
            if (event.shiftKey) {
              onRedo?.();
            } else {
              onUndo?.();
            }
            break;
          case 'y':
            event.preventDefault();
            onRedo?.();
            break;
          case 'c':
            event.preventDefault();
            onCopy?.();
            break;
          case 'v':
            event.preventDefault();
            onPaste?.();
            break;
          case 'a':
            event.preventDefault();
            onSelectAll?.();
            break;
          case 'n':
            event.preventDefault();
            onResetCanvas();
            break;
          case '+':
          case '=':
            event.preventDefault();
            onZoomIn();
            break;
          case '-':
            event.preventDefault();
            onZoomOut();
            break;
        }
        return;
      }

      // Regular key shortcuts
      switch (event.key.toLowerCase()) {
        case 'v':
          onToolChange('select');
          break;
        case 'h':
          onToolChange('pan');
          break;
        case 't':
          onToolChange('text');
          break;
        case 'r':
          onToolChange('rectangle');
          break;
        case 'c':
          onToolChange('circle');
          break;
        case 'l':
          onToolChange('connector');
          break;
        case 'p':
          onToolChange('sketch');
          break;
        case 'g':
          onToggleGrid?.();
          break;
        case 's':
          onToggleSnap?.();
          break;
        case '+':
        case '=':
          event.preventDefault();
          onZoomIn();
          break;
        case '-':
          event.preventDefault();
          onZoomOut();
          break;
        case '0':
          onResetView();
          break;
        case 'delete':
        case 'backspace':
          event.preventDefault();
          onDelete?.();
          break;
        case 'escape':
          // Switch to select tool on escape
          onToolChange('select');
          break;
        case 'n':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            onResetCanvas();
          }
          break;
      }

      // Space for pan (temporary)
      if (event.code === 'Space') {
        event.preventDefault();
        // Could implement temporary pan mode here
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onToolChange, onZoomIn, onZoomOut, onResetView, onResetCanvas, onUndo, onRedo, onDelete, onCopy, onPaste, onSelectAll, onToggleGrid, onToggleSnap]);
};