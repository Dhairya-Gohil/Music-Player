import React, { useState } from 'react';
import { X, CheckSquare, Square, Trash2, Plus, ListTodo } from 'lucide-react';

export default function TodoListDialog({ isOpen, onClose, todos, onAddTodo, onToggleTodo, onDeleteTodo }) {
  const [inputText, setInputText] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onAddTodo(inputText.trim());
    setInputText('');
  };

  const completedCount = todos.filter(t => t.completed).length;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.16)',
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          boxSizing: 'border-box',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            borderBottom: '1px solid rgba(0, 0, 0, 0.06)',
            paddingBottom: '14px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              backgroundColor: 'var(--bg-pink-card)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <ListTodo size={20} color="var(--accent-pink)" />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3 style={{
                fontSize: '17px',
                fontWeight: '800',
                color: 'var(--text-main)',
                margin: 0,
                lineHeight: 1.25,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                Song Goals & Tasks
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                {completedCount} of {todos.length} completed
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              background: '#f8fafc',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Input row (constrained cleanly inside modal width) */}
        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            width: '100%'
          }}
        >
          <input
            type="text"
            placeholder="Add a song goal or task..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            style={{
              flex: 1,
              minWidth: 0,
              padding: '11px 14px',
              borderRadius: '14px',
              border: '1.5px solid var(--border-search)',
              backgroundColor: '#faf8f5',
              color: 'var(--text-main)',
              fontSize: '14px',
              outline: 'none'
            }}
          />
          <button
            type="submit"
            className="btn-red-action"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px',
              padding: '11px 16px',
              borderRadius: '14px',
              whiteSpace: 'nowrap',
              flexShrink: 0
            }}
          >
            <Plus size={16} /> Add
          </button>
        </form>

        {/* List of Tasks */}
        <div style={{
          maxHeight: '320px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          {todos.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '28px 16px',
              color: 'var(--text-muted)',
              fontSize: '13.5px',
              lineHeight: 1.5,
              backgroundColor: '#faf8f5',
              borderRadius: '14px',
              border: '1px dashed rgba(0, 0, 0, 0.08)'
            }}>
              No tasks yet. Add your first song goal above.
            </div>
          ) : (
            todos.map(todo => (
              <div
                key={todo.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '12px 14px',
                  borderRadius: '14px',
                  backgroundColor: todo.completed ? '#f8fafc' : '#faf8f5',
                  border: '1px solid rgba(0, 0, 0, 0.05)',
                  transition: 'all 0.15s ease'
                }}
              >
                <div
                  onClick={() => onToggleTodo(todo.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    cursor: 'pointer',
                    flex: 1,
                    minWidth: 0
                  }}
                >
                  {todo.completed ? (
                    <CheckSquare size={18} color="var(--accent-pink)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <Square size={18} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <span style={{
                    fontSize: '14px',
                    lineHeight: 1.4,
                    color: todo.completed ? 'var(--text-muted)' : 'var(--text-main)',
                    textDecoration: todo.completed ? 'line-through' : 'none',
                    wordBreak: 'break-word'
                  }}>
                    {todo.text}
                  </span>
                </div>

                <button
                  onClick={() => onDeleteTodo(todo.id)}
                  title="Delete goal"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-dim)',
                    padding: '2px',
                    display: 'flex',
                    alignItems: 'center',
                    flexShrink: 0,
                    marginTop: '1px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-dim)'}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
