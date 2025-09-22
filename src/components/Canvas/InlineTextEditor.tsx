import React, { useState, useEffect, useRef } from 'react';
import { TextElement } from '../../types/canvas';

interface InlineTextEditorProps {
  element: TextElement;
  viewportX: number;
  viewportY: number;
  zoom: number;
  onSave: (newContent: string) => void;
  onCancel: () => void;
}

export const InlineTextEditor: React.FC<InlineTextEditorProps> = ({
  element,
  viewportX,
  viewportY,
  zoom,
  onSave,
  onCancel,
}) => {
  const [content, setContent] = useState(element.data.content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Calculate screen position based on canvas position and viewport
  const screenX = (element.position.x + viewportX) * zoom;
  const screenY = (element.position.y + viewportY) * zoom;

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, []);

  const handleSave = () => {
    onSave(content);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  const handleBlur = () => {
    handleSave();
  };

  // Auto-resize textarea based on content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [content]);

  return (
    <textarea
      ref={textareaRef}
      value={content}
      onChange={(e) => setContent(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      style={{
        position: 'absolute',
        left: `${screenX}px`,
        top: `${screenY}px`,
        width: `${element.data.width * zoom}px`,
        minHeight: `${element.data.height * zoom}px`,
        fontSize: `${element.data.fontSize * zoom}px`,
        color: element.data.color,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        border: '2px solid #3b82f6',
        borderRadius: '4px',
        padding: '4px',
        resize: 'none',
        outline: 'none',
        fontFamily: 'inherit',
        lineHeight: '1.2',
        overflow: 'hidden',
        zIndex: 1000,
      }}
      rows={1}
    />
  );
};