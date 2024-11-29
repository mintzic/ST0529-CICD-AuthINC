import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const EmailPreview = ({ isOpen, onClose, elements, backgroundColor, viewMode }) => {
  if (!isOpen) return null;

  const generatePreviewHtml = () => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Email Template Preview</title>
          <style>
            body { 
              margin: 0; 
              padding: 0; 
              font-family: Arial, sans-serif; 
            }
            .email-container { 
              max-width: ${viewMode === 'desktop' ? '600px' : '320px'}; 
              margin: 0 auto; 
              padding: 20px;
              background-color: ${backgroundColor};
            }
            .button { 
              display: inline-block; 
              text-decoration: none; 
              border-radius: 4px; 
            }
          </style>
        </head>
        <body>
          <div class="email-container">
            ${elements.map(element => {
              switch(element.type) {
                case 'text':
                  return `<div style="
                    margin: 10px 0;
                    color: ${element.style.color || '#000000'};
                    font-family: ${element.style.fontFamily || 'Arial'};
                    font-size: ${element.style.fontSize || '16px'};
                    text-align: ${element.style.textAlign || 'left'};
                  ">${element.content}</div>`;
                
                case 'button':
                  return `<div style="text-align: ${element.style.textAlign || 'left'}; margin: 10px 0;">
                    <a href="${element.url || '#'}" 
                      class="button" 
                      style="
                        background-color: ${element.style.backgroundColor || '#3B82F6'};
                        color: ${element.style.color || '#FFFFFF'};
                        padding: 12px 24px;
                        width: ${element.width}px;
                        height: ${element.height}px;
                        line-height: ${element.height}px;
                        display: inline-block;
                        text-decoration: none;
                        text-align: center;
                      ">${element.content}</a>
                  </div>`;
                
                case 'image':
                  return `<div style="margin: 10px 0;">
                    <img 
                      src="${element.src}" 
                      alt="${element.alt || ''}" 
                      style="
                        width: 100%;
                        height: 300px;
                        object-fit: cover;
                      "
                    />
                  </div>`;
                
                default:
                  return '';
              }
            }).join('\n')}
          </div>
        </body>
      </html>
    `;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg w-[90vw] h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-medium">Preview</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex-1 overflow-auto p-4">
          <iframe
            srcDoc={generatePreviewHtml()}
            className="w-full h-full border-0"
            title="Email Preview"
          />
        </div>
      </div>
    </div>
  );
};

export default EmailPreview; 