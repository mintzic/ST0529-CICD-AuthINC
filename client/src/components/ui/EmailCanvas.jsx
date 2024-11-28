import React from 'react';
import EmailElement from './EmailElement';

const EmailCanvas = ({
  elements,
  selectedId,
  onSelect,
  onDrop,
  onElementUpdate,
  gridEnabled,
  gridSize = 10,
  viewMode,
  backgroundColor
}) => {
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    onDrop(x, y, e);
  };

  const handleCanvasClick = (e) => {
    if (e.target === e.currentTarget || e.target.classList.contains('email-canvas')) {
      onSelect(null);
    }
  };

  return (
    <div className="flex-1 bg-gray-50 p-4 overflow-auto">
      <div
        className="bg-white rounded-lg shadow mx-auto relative transition-all duration-300 email-canvas"
        style={{
          width: viewMode === 'desktop' ? '600px' : '320px',
          minHeight: '800px',
          backgroundColor: backgroundColor,
          backgroundImage: gridEnabled
            ? `repeating-linear-gradient(0deg, transparent, transparent ${gridSize - 1}px, #e5e7eb ${gridSize - 1}px, #e5e7eb ${gridSize}px),
               repeating-linear-gradient(90deg, transparent, transparent ${gridSize - 1}px, #e5e7eb ${gridSize - 1}px, #e5e7eb ${gridSize}px)`
            : 'none',
          backgroundSize: `${gridSize}px ${gridSize}px`
        }}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleCanvasClick}
      >
        {elements.length === 0 && (
          <div className="absolute inset-0 flex flex-col">
            <div className="flex-1 p-4 border-2 border-dashed border-gray-200 m-2 rounded">
              Drop content here
            </div>
          </div>
        )}
        <div className="relative w-full min-h-full" onClick={handleCanvasClick}>
          {elements.map((element) => (
            <div 
              key={element.id}
              className="w-full"
              style={{
                position: 'relative',
                left: 0,
                top: 0,
                padding: '0 1rem'
              }}
            >
              <EmailElement
                element={element}
                selected={selectedId === element.id}
                onClick={() => onSelect(element.id)}
                onUpdate={(updates) => onElementUpdate(element.id, updates)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmailCanvas;