import React, { useState, useReducer } from 'react';
import EmailToolbox from './EmailToolbox';
import EmailCanvas from './EmailCanvas';
import EmailProperties from './EmailProperties';
import EmailToolbar from './EmailToolbar';

// History reducer for undo/redo
const historyReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ELEMENT':
      return {
        past: [...state.past, state.present],
        present: [...state.present, action.element],
        future: []
      };
    case 'UPDATE_ELEMENT':
      return {
        past: [...state.past, state.present],
        present: state.present.map(el => 
          el.id === action.elementId ? { ...el, ...action.updates } : el
        ),
        future: []
      };
    case 'DELETE_ELEMENT':
      return {
        past: [...state.past, state.present],
        present: state.present.filter(el => el.id !== action.elementId),
        future: []
      };
    case 'UNDO':
      if (state.past.length === 0) return state;
      return {
        past: state.past.slice(0, -1),
        present: state.past[state.past.length - 1],
        future: [state.present, ...state.future]
      };
    case 'REDO':
      if (state.future.length === 0) return state;
      return {
        past: [...state.past, state.present],
        present: state.future[0],
        future: state.future.slice(1)
      };
    default:
      return state;
  }
};

const EmailDesigner = () => {
  const [history, dispatch] = useReducer(historyReducer, {
    past: [],
    present: [],
    future: []
  });
  
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [gridEnabled, setGridEnabled] = useState(true);
  const [gridSize] = useState(20);
  const [viewMode, setViewMode] = useState('desktop');
  const [sections, setSections] = useState([
    {
      id: 'section1',
      width: 560,
      columns: [{ width: '100%' }]
    },
    {
      id: 'section2',
      width: 560,
      columns: [{ width: '100%' }]
    },
    {
      id: 'section3',
      width: 560,
      columns: [{ width: '100%' }]
    }
  ]);
  
  const [selectedSectionId, setSelectedSectionId] = useState(null);
  
  const handleUpdateSection = (sectionId, updates) => {
    setSections(sections.map(section => 
      section.id === sectionId ? { ...section, ...updates } : section
    ));
  };
  const handleDragStart = (e, item) => {
    e.dataTransfer.setData('application/json', JSON.stringify(item));
  };

  const handleDrop = (x, y, e, sectionId) => {
    try {
      const item = JSON.parse(e.dataTransfer.getData('application/json'));
      const newElement = {
        id: `${item.id}-${Date.now()}`,
        type: item.id,
        x: gridEnabled ? Math.round(x / gridSize) * gridSize : x,
        y: gridEnabled ? Math.round(y / gridSize) * gridSize : y,
        width: 200,
        height: 100,
        content: item.id === 'text' ? 'Edit this text' : 'New Button',
        sectionId: sectionId,
        style: {
          fontFamily: 'Arial',
          fontSize: '16px',
          color: '#000000'
        }
      };
      
      dispatch({ type: 'ADD_ELEMENT', element: newElement });
      setSelectedElementId(newElement.id);
    } catch (error) {
      console.error('Error adding element:', error);
    }
  };

  const handleElementUpdate = (elementId, updates) => {
    if (!elementId) return;
    dispatch({ type: 'UPDATE_ELEMENT', elementId, updates });
  };

  const handleDeleteElement = (elementId) => {
    dispatch({ type: 'DELETE_ELEMENT', elementId });
    if (selectedElementId === elementId) {
      setSelectedElementId(null);
    }
  };

  const handleSave = () => {
    const template = {
      elements: history.present,
      id: Date.now(),
      name: `Template ${Date.now()}`
    };
    
    const savedTemplates = JSON.parse(localStorage.getItem('emailTemplates') || '[]');
    localStorage.setItem('emailTemplates', JSON.stringify([...savedTemplates, template]));
  };

  const handleExport = () => {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Email Template</title>
        </head>
        <body style="margin: 0; padding: 0;">
          <table width="600" cellpadding="0" cellspacing="0" style="margin: 0 auto;">
            ${history.present.map(element => {
              const style = Object.entries(element.style || {})
                .map(([key, value]) => `${key}:${value}`)
                .join(';');
              
              return `
                <tr>
                  <td style="position: relative; left: ${element.x}px; top: ${element.y}px;">
                    <div style="width:${element.width}px;height:${element.height}px;${style}">
                      ${element.content || ''}
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </table>
        </body>
      </html>
    `;
    
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'email-template.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-screen">
      <EmailToolbar
        onUndo={() => dispatch({ type: 'UNDO' })}
        onRedo={() => dispatch({ type: 'REDO' })}
        onSave={handleSave}
        onExport={handleExport}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        gridEnabled={gridEnabled}
        onToggleGrid={() => setGridEnabled(!gridEnabled)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <EmailToolbox
          onDragStart={handleDragStart}
        />
        
        <EmailCanvas
          elements={history.present}
          selectedId={selectedElementId}
          onSelect={setSelectedElementId}
          onDrop={handleDrop}
          onElementUpdate={handleElementUpdate}
          gridEnabled={gridEnabled}
          gridSize={gridSize}
          viewMode={viewMode}
        />
        
        <EmailProperties
          element={history.present.find(el => el.id === selectedElementId)}
          onUpdate={(updates) => handleElementUpdate(selectedElementId, updates)}
        />
      </div>
    </div>
  );
};

export default EmailDesigner;