import React, { useState } from 'react';

const EmailElement = ({ element, selected, onClick, onUpdate }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = (e) => {
    setIsDragging(true);
    const rect = e.target.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    e.dataTransfer.setData('text/plain', JSON.stringify({ offsetX, offsetY }));
  };

  const handleDrag = (e) => {
    if (!e.clientX || !e.clientY) return;
    
    const canvas = e.target.parentElement;
    const rect = canvas.getBoundingClientRect();
    const offsetData = JSON.parse(e.dataTransfer.getData('text/plain'));
    
    const x = e.clientX - rect.left - offsetData.offsetX;
    const y = e.clientY - rect.top - offsetData.offsetY;
    
    onUpdate({ x, y });
  };

  const getElementContent = () => {
    switch (element.type) {
      case 'text':
        return (
          <div
            style={{
              fontFamily: element.style?.fontFamily,
              fontSize: element.style?.fontSize,
              ...element.style
            }}
          >
            {element.content}
          </div>
        );
      case 'button':
        return (
          <button
            className="px-4 py-2 bg-blue-500 text-white rounded"
            style={element.style}
          >
            {element.content}
          </button>
        );
      case 'image':
        return (
          <div className="bg-gray-100 flex items-center justify-center">
            {element.src ? (
              <img src={element.src} alt={element.alt || ''} className="max-w-full max-h-full" />
            ) : (
              <span className="text-gray-400">Drop image here</span>
            )}
          </div>
        );
      case 'columns':
        return (
          <div className="grid grid-cols-2 gap-4 w-full h-full">
            <div className="border border-dashed border-gray-300" />
            <div className="border border-dashed border-gray-300" />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDrag={handleDrag}
      onDragEnd={() => setIsDragging(false)}
      onClick={onClick}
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