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
  viewMode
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

  return (
    <div className="flex-1 bg-gray-50 p-4 overflow-auto">
      <div
        className="bg-white rounded-lg shadow mx-auto relative transition-all duration-300"
        style={{
          width: viewMode === 'desktop' ? '600px' : '320px',
          minHeight: '800px',
          backgroundImage: gridEnabled
            ? `repeating-linear-gradient(0deg, transparent, transparent ${gridSize - 1}px, #e5e7eb ${gridSize - 1}px, #e5e7eb ${gridSize}px),
               repeating-linear-gradient(90deg, transparent, transparent ${gridSize - 1}px, #e5e7eb ${gridSize - 1}px, #e5e7eb ${gridSize}px)`
            : 'none',
          backgroundSize: `${gridSize}px ${gridSize}px`
        }}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="absolute inset-0 flex flex-col">
          <div className="flex-1 p-4 border-2 border-dashed border-gray-200 m-2 rounded">
            Drop content here
          </div>
        </div>
        {elements.map((element) => (
          <EmailElement
            key={element.id}
            element={element}
            selected={selectedId === element.id}
            onClick={() => onSelect(element.id)}
            onUpdate={(updates) => onElementUpdate(element.id, updates)}
          />
        ))}
      </div>
    </div>
  );
};

export default EmailCanvas;