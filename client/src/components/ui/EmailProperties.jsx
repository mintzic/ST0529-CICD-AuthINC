import React from 'react';
import { Card, CardContent } from './card';
import { Input } from './input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';

const EmailProperties = ({ element, onUpdate }) => {
  if (!element) return null;

  const fonts = [
    'Arial',
    'Helvetica',
    'Times New Roman',
    'Georgia',
    'Verdana'
  ];

  const fontSizes = [
    '12px', '14px', '16px', '18px', '20px', '24px', '32px'
  ];

  return (
    <div className="w-64 border-l border-gray-200 bg-white p-4">
      <h3 className="text-sm font-medium mb-4">Properties</h3>
      <Card>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs mb-1">X</label>
                <Input
                  type="number"
                  value={element.x}
                  onChange={(e) => onUpdate({ x: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-xs mb-1">Y</label>
                <Input
                  type="number"
                  value={element.y}
                  onChange={(e) => onUpdate({ y: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs mb-1">Width</label>
                <Input
                  type="number"
                  value={element.width}
                  onChange={(e) => onUpdate({ width: parseInt(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-xs mb-1">Height</label>
                <Input
                  type="number"
                  value={element.height}
                  onChange={(e) => onUpdate({ height: parseInt(e.target.value) })}
                />
              </div>
            </div>

            {element.type === 'text' && (
              <>
                <div>
                  <label className="text-xs mb-1">Font</label>
                  <Select 
                    value={element.style?.fontFamily} 
                    onValueChange={(value) => onUpdate({
                      style: { ...element.style, fontFamily: value }
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select font" />
                    </SelectTrigger>
                    <SelectContent>
                      {fonts.map(font => (
                        <SelectItem key={font} value={font}>{font}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs mb-1">Font Size</label>
                  <Select
                    value={element.style?.fontSize}
                    onValueChange={(value) => onUpdate({
                      style: { ...element.style, fontSize: value }
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent>
                      {fontSizes.map(size => (
                        <SelectItem key={size} value={size}>{size}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs mb-1">Text Content</label>
                  <Input
                    type="text"
                    value={element.content}
                    onChange={(e) => onUpdate({ content: e.target.value })}
                  />
                </div>
              </>
            )}

            {element.type === 'button' && (
              <>
                <div>
                  <label className="text-xs mb-1">Button Text</label>
                  <Input
                    type="text"
                    value={element.content}
                    onChange={(e) => onUpdate({ content: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs mb-1">Link URL</label>
                  <Input
                    type="text"
                    value={element.url}
                    onChange={(e) => onUpdate({ url: e.target.value })}
                  />
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailProperties;