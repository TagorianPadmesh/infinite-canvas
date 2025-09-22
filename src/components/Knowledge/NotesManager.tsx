/**
 * Notes Manager Component - Manage connected notes for elements
 */

import React, { useState } from 'react';
import { FileText, Plus, Edit2, Trash2, Tag as TagIcon, User, Calendar, Link2 } from 'lucide-react';
import { ConnectedNote, Tag } from '../../types/knowledge';
import { CanvasElement } from '../../types/canvas';
import { User as UserType } from '../../types/collaboration';

interface NotesManagerProps {
  notes: ConnectedNote[];
  elements: CanvasElement[];
  tags: Tag[];
  currentUser: UserType;
  selectedElementId?: string;
  onCreateNote: (elementId: string, title: string, content: string, tags?: string[]) => void;
  onUpdateNote: (noteId: string, updates: Partial<ConnectedNote>) => void;
  onDeleteNote: (noteId: string) => void;
}

interface CreateNoteFormData {
  title: string;
  content: string;
  elementId: string;
  selectedTags: string[];
}

export const NotesManager: React.FC<NotesManagerProps> = ({
  notes,
  elements,
  tags,
  currentUser,
  selectedElementId,
  onCreateNote,
  onUpdateNote,
  onDeleteNote
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingNote, setEditingNote] = useState<ConnectedNote | null>(null);
  const [formData, setFormData] = useState<CreateNoteFormData>({
    title: '',
    content: '',
    elementId: selectedElementId || '',
    selectedTags: []
  });

  const filteredNotes = selectedElementId 
    ? notes.filter(note => note.elementId === selectedElementId)
    : notes;

  const handleCreateNote = () => {
    if (formData.title.trim() && formData.content.trim() && formData.elementId) {
      onCreateNote(
        formData.elementId,
        formData.title.trim(),
        formData.content.trim(),
        formData.selectedTags
      );
      
      resetForm();
    }
  };

  const handleUpdateNote = () => {
    if (editingNote && formData.title.trim() && formData.content.trim()) {
      onUpdateNote(editingNote.id, {
        title: formData.title.trim(),
        content: formData.content.trim(),
        tags: formData.selectedTags
      });
      
      resetForm();
    }
  };

  const startEditing = (note: ConnectedNote) => {
    setEditingNote(note);
    setFormData({
      title: note.title,
      content: note.content,
      elementId: note.elementId,
      selectedTags: note.tags
    });
    setShowCreateForm(true);
  };

  const resetForm = () => {
    setEditingNote(null);
    setShowCreateForm(false);
    setFormData({
      title: '',
      content: '',
      elementId: selectedElementId || '',
      selectedTags: []
    });
  };

  const toggleTag = (tagId: string) => {
    setFormData({
      ...formData,
      selectedTags: formData.selectedTags.includes(tagId)
        ? formData.selectedTags.filter(t => t !== tagId)
        : [...formData.selectedTags, tagId]
    });
  };

  const getElementName = (elementId: string) => {
    const element = elements.find(el => el.id === elementId);
    return element ? `${element.type} (${elementId.slice(0, 8)})` : elementId;
  };

  const getTagsByIds = (tagIds: string[]) => {
    return tags.filter(tag => tagIds.includes(tag.id));
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700/50">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-white">Notes</h3>
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            disabled={!selectedElementId && elements.length === 0}
          >
            <Plus size={14} />
            <span>New Note</span>
          </button>
        </div>

        {selectedElementId && (
          <div className="mt-3 p-3 bg-gray-800/50 rounded-lg">
            <div className="text-sm text-gray-300">
              Notes for: <span className="text-white font-medium">{getElementName(selectedElementId)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <div className="p-4 border-b border-gray-700/50 bg-gray-800/30">
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Note title..."
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Element
              </label>
              <select
                value={formData.elementId}
                onChange={(e) => setFormData({ ...formData, elementId: e.target.value })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={!!selectedElementId}
              >
                <option value="">Select an element...</option>
                {elements.map(element => (
                  <option key={element.id} value={element.id}>
                    {getElementName(element.id)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Content
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Write your note content here..."
                rows={4}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            {tags.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tags
                </label>
                <div className="flex flex-wrap gap-2">
                  {tags.map(tag => (
                    <button
                      key={tag.id}
                      onClick={() => toggleTag(tag.id)}
                      className={`flex items-center space-x-1 px-2 py-1 text-xs rounded-lg border transition-colors ${
                        formData.selectedTags.includes(tag.id)
                          ? 'bg-opacity-20 border-opacity-50 text-white'
                          : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600'
                      }`}
                      style={formData.selectedTags.includes(tag.id) ? {
                        backgroundColor: tag.color + '33',
                        borderColor: tag.color + '80',
                        color: tag.color
                      } : {}}
                    >
                      <TagIcon size={10} />
                      <span>{tag.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex space-x-2">
              <button
                onClick={editingNote ? handleUpdateNote : handleCreateNote}
                className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                disabled={!formData.title.trim() || !formData.content.trim() || !formData.elementId}
              >
                {editingNote ? 'Update Note' : 'Create Note'}
              </button>
              <button
                onClick={resetForm}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto">
        {filteredNotes.length === 0 ? (
          <div className="text-center text-gray-400 py-8 px-4">
            <FileText size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">No notes yet</p>
            <p className="text-sm">
              {selectedElementId 
                ? 'Create a note for this element'
                : 'Select an element and create your first note'
              }
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {filteredNotes.map(note => {
              const noteTags = getTagsByIds(note.tags);
              
              return (
                <div
                  key={note.id}
                  className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 hover:bg-gray-800/70 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h4 className="text-white font-medium text-lg">{note.title}</h4>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => startEditing(note)}
                        className="p-1 text-gray-400 hover:text-white transition-colors"
                        title="Edit note"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => onDeleteNote(note.id)}
                        className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                        title="Delete note"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="text-gray-300 text-sm mb-3 whitespace-pre-wrap">
                    {note.content}
                  </div>

                  {noteTags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {noteTags.map(tag => (
                        <span
                          key={tag.id}
                          className="inline-flex items-center space-x-1 px-2 py-0.5 text-xs rounded-lg"
                          style={{
                            backgroundColor: tag.color + '33',
                            borderColor: tag.color + '80',
                            color: tag.color,
                            border: `1px solid ${tag.color}80`
                          }}
                        >
                          <TagIcon size={8} />
                          <span>{tag.name}</span>
                        </span>
                      ))}
                    </div>
                  )}

                  {!selectedElementId && (
                    <div className="flex items-center text-xs text-gray-400 mb-2">
                      <Link2 size={12} className="mr-1" />
                      <span>Attached to: {getElementName(note.elementId)}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center">
                        <User size={12} className="mr-1" />
                        <span>{note.createdBy === currentUser.id ? 'You' : note.createdBy}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar size={12} className="mr-1" />
                        <span>{note.createdAt.toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    {note.linkedNotes.length > 0 && (
                      <div className="flex items-center">
                        <Link2 size={12} className="mr-1" />
                        <span>{note.linkedNotes.length} linked note{note.linkedNotes.length !== 1 ? 's' : ''}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesManager;