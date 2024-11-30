// Template presets
export const EMAIL_TEMPLATES = {
    newsletter: {
      name: 'Newsletter',
      elements: [
        {
          id: 'header',
          type: 'text',
          x: 20,
          y: 20,
          width: 560,
          height: 60,
          content: 'Newsletter Header',
          style: {
            fontFamily: 'Arial',
            fontSize: '24px',
            textAlign: 'center',
            fontWeight: 'bold'
          }
        },
        {
          id: 'body',
          type: 'text',
          x: 20,
          y: 100,
          width: 560,
          height: 200,
          content: 'Add your content here...',
          style: {
            fontFamily: 'Arial',
            fontSize: '16px'
          }
        },
        {
          id: 'cta-button',
          type: 'button',
          x: 200,
          y: 320,
          width: 200,
          height: 40,
          content: 'Read More',
          url: '#',
          style: {
            backgroundColor: '#007bff',
            color: 'white',
            borderRadius: '4px'
          }
        }
      ]
    },
    welcome: {
      name: 'Welcome Email',
      elements: [
        {
          id: 'welcome-header',
          type: 'text',
          x: 20,
          y: 20,
          width: 560,
          height: 80,
          content: 'Welcome to Our Platform!',
          style: {
            fontFamily: 'Arial',
            fontSize: '28px',
            textAlign: 'center',
            fontWeight: 'bold'
          }
        }
      ]
    }
  };
  
  // Helper functions for template management
  export const templateHelpers = {
    saveTemplate: (template) => {
      const templates = JSON.parse(localStorage.getItem('emailTemplates') || '[]');
      templates.push(template);
      localStorage.setItem('emailTemplates', JSON.stringify(templates));
    },
  
    loadTemplate: (templateId) => {
      const templates = JSON.parse(localStorage.getItem('emailTemplates') || '[]');
      return templates.find(t => t.id === templateId);
    },
  
    loadPresetTemplate: (templateKey) => {
      return EMAIL_TEMPLATES[templateKey];
    }
  };
  
  // Grid helpers
  export const gridHelpers = {
    snapToGrid: (value, gridSize) => {
      return Math.round(value / gridSize) * gridSize;
    },
  
    calculateGridPosition: (mouseX, mouseY, gridSize, bounds) => {
      const x = Math.max(0, Math.min(mouseX, bounds.width - gridSize));
      const y = Math.max(0, Math.min(mouseY, bounds.height - gridSize));
      return {
        x: gridHelpers.snapToGrid(x, gridSize),
        y: gridHelpers.snapToGrid(y, gridSize)
      };
    }
  };
  
  // HTML generation helpers
  export const htmlHelpers = {
    generateElementHTML: (element) => {
      const style = Object.entries(element.style || {})
        .map(([key, value]) => `${key}:${value}`)
        .join(';');
  
      switch (element.type) {
        case 'text':
          return `<div style="position:absolute;left:${element.x}px;top:${element.y}px;width:${element.width}px;height:${element.height}px;${style}">${element.content}</div>`;
        case 'button':
          return `<a href="${element.url}" style="position:absolute;left:${element.x}px;top:${element.y}px;width:${element.width}px;height:${element.height}px;${style};text-decoration:none;display:inline-block;text-align:center;line-height:${element.height}px">${element.content}</a>`;
        case 'image':
          return `<img src="${element.src}" alt="${element.alt || ''}" style="position:absolute;left:${element.x}px;top:${element.y}px;width:${element.width}px;height:${element.height}px;${style}" />`;
        default:
          return '';
      }
    },
  
    generateEmailHTML: (elements) => {
      return `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>Email Template</title>
          </head>
          <body style="margin:0;padding:0;background-color:#ffffff;">
            <div style="width:600px;margin:0 auto;position:relative;min-height:800px;">
              ${elements.map(htmlHelpers.generateElementHTML).join('\n')}
            </div>
          </body>
        </html>
      `;
    }
  };
  
  // Element creation helpers
  export const elementHelpers = {
    createDefaultElement: (type, x, y) => {
      const baseElement = {
        id: `${type}-${Date.now()}`,
        type,
        x,
        y,
        width: 200,
        height: type === 'button' ? 40 : 100,
        style: {
          fontFamily: 'Arial',
          fontSize: '16px',
          color: '#000000'
        }
      };
  
      switch (type) {
        case 'text':
          return {
            ...baseElement,
            content: 'Edit this text'
          };
        case 'button':
          return {
            ...baseElement,
            content: 'Click me',
            url: '#',
            style: {
              ...baseElement.style,
              backgroundColor: '#007bff',
              color: '#ffffff',
              borderRadius: '4px'
            }
          };
        case 'image':
          return {
            ...baseElement,
            src: '',
            alt: ''
          };
        default:
          return baseElement;
      }
    }
  };
  
  export const validateTemplate = (template) => {
    // Add validation logic here
    const requiredFields = ['id', 'name', 'elements'];
    const hasRequiredFields = requiredFields.every(field => template.hasOwnProperty(field));
    
    if (!hasRequiredFields) {
      throw new Error('Template is missing required fields');
    }
  
    // Validate each element
    template.elements.forEach((element) => {
      if (!element.id || !element.type) {
        throw new Error('Element is missing required fields');
      }
    });
  
    return true;
  };