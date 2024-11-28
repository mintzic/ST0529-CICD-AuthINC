import React, { useState, useRef } from 'react';

const EmailElement = ({ element, selected, onClick, onUpdate }) => {
  const [isDragging, setIsDragging] = useState(false);
  const dragOffsetRef = useRef({ x: 0, y: 0 });

  const handleDragStart = (e) => {
    setIsDragging(true);
    const rect = e.target.getBoundingClientRect();
    dragOffsetRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
    e.dataTransfer.setData('text/plain', JSON.stringify(dragOffsetRef.current));
  };

  const handleDrag = (e) => {
    if (!e.clientX || !e.clientY) return;
    
    const canvas = e.target.closest('.email-canvas');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - dragOffsetRef.current.x;
    const y = e.clientY - rect.top - dragOffsetRef.current.y;
    
    onUpdate({ x, y });
  };

  const handleTextChange = (e) => {
    if (element.type === 'text') {
      onUpdate({ content: e.target.innerText });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Delete' && selected) {
      onUpdate({ deleted: true });
    }
  };

  const getElementContent = () => {
    switch (element.type) {
      case 'text':
        return (
          <div
            contentEditable={selected}
            onBlur={handleTextChange}
            style={{
              fontFamily: element.style?.fontFamily,
              fontSize: element.style?.fontSize,
              ...element.style
            }}
            suppressContentEditableWarning={true}
          >
            {element.content}
          </div>
        );
      case 'image':
        return (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
            {element.src ? (
              <img src={element.src} alt={element.alt || ''} className="max-w-full max-h-full" />
            ) : (
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      onUpdate({ src: event.target.result });
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            )}
          </div>
        );
      // ... other cases remain the same
    }
  };

  return (
    <div
      draggable={true}
      onDragStart={handleDragStart}
      onDrag={handleDrag}
      onDragEnd={() => setIsDragging(false)}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      className={`absolute ${selected ? 'ring-2 ring-blue-500' : ''}`}
      style={{
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        cursor: 'move',
        backgroundColor: isDragging ? 'rgba(0,0,0,0.1)' : 'transparent',
      }}
    >
      {getElementContent()}
      {selected && (
        <div className="absolute -top-6 left-0 bg-blue-500 text-white text-xs px-2 py-1 rounded-t">
          {element.type}
        </div>
      )}
    </div>
  );
};

export default EmailElement;