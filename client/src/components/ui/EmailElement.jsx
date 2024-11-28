import React, { useState, useRef } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const EmailElement = ({ element, selected, onClick, onUpdate }) => {
  const [isDragging, setIsDragging] = useState(false);
  const elementRef = useRef(null);

  const handleDragStart = (e) => {
    const isTextInput = e.target.getAttribute('contenteditable') === 'true';
    if (isTextInput) {
      e.preventDefault();
      return;
    }
    
    setIsDragging(true);
    const rect = e.target.getBoundingClientRect();
    e.dataTransfer.setData('text/plain', JSON.stringify({
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top
    }));
  };

  const handleTextChange = (e) => {
    const content = e.target.innerHTML;
    onUpdate({ content });
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    onUpdate({ deleted: true });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.target.blur();
    }
  };

  const getElementContent = () => {
    switch (element.type) {
      case 'text':
        return (
          <div
            contentEditable={true}
            onBlur={handleTextChange}
            onKeyDown={handleKeyDown}
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
            dangerouslySetInnerHTML={{ __html: element.content }}
            style={{
              ...element.style,
              minHeight: '2rem',
              padding: '0.5rem',
              cursor: 'text',
              whiteSpace: 'pre-wrap',
              outline: 'none'
            }}
          />
        );
      case 'button':
        return (
          <div 
            className="w-full"
            style={{ 
              display: 'flex',
              justifyContent: element.style?.textAlign === 'center' ? 'center' : 
                             element.style?.textAlign === 'right' ? 'flex-end' : 
                             'flex-start',
              padding: '0.5rem 0'
            }}
          >
            <button
              className="rounded transition-colors"
              style={{
                backgroundColor: element.style.backgroundColor || '#3B82F6',
                color: element.style.color || '#FFFFFF',
                cursor: 'pointer',
                padding: '0.75rem 1.5rem',
                border: 'none',
                outline: 'none',
                width: element.width ? `${element.width}px` : 'auto',
                height: element.height ? `${element.height}px` : 'auto'
              }}
            >
              {element.content}
            </button>
          </div>
        );
      case 'image':
        return (
          <div className="relative w-full" style={{ minHeight: '300px' }}>
            {element.src ? (
              <img 
                src={element.src} 
                alt={element.alt || ''} 
                className="w-full"
                style={{
                  width: '100%',
                  height: '300px',
                  objectFit: 'cover'
                }}
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100">
                <input 
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (evt) => {
                        onUpdate({ src: evt.target?.result });
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <span className="text-gray-400">Click to upload image</span>
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      ref={elementRef}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={() => setIsDragging(false)}
      onClick={onClick}
      className={`relative mb-4 ${selected ? 'ring-2 ring-blue-500' : ''}`}
      style={{
        cursor: element.type === 'text' ? 'default' : 'move',
        width: element.type === 'image' ? '100%' : 'fit-content'
      }}
    >
      {getElementContent()}
      
      {selected && (
        <div className="absolute -top-6 right-0 flex items-center gap-1">
          <div className="bg-blue-500 text-white text-xs px-2 py-1 rounded-t">
            {element.type}
          </div>
          <Button
            size="sm"
            variant="destructive"
            className="h-6 rounded-t"
            onClick={handleDelete}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default EmailElement;