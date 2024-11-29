import React from 'react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from "@/components/ui/textarea";

const EmailProperties = ({ element, onUpdate }) => {
  const handleStyleChange = (property, value) => {
    onUpdate({
      style: { ...element.style, [property]: value }
    });
  };

  return (
    <div className="w-80 border-l border-gray-200 bg-white p-4">
      <h3 className="text-sm font-medium mb-4">
        {element.type === 'canvas' ? 'Canvas Settings' : 'Element Settings'}
      </h3>
      <Card>
        <CardContent className="space-y-4">
          {/* Canvas Settings */}
          {element.type === 'canvas' && (
            <div>
              <label className="text-xs mb-1 block">Canvas Background Color</label>
              <Input
                type="color"
                value={element.style?.backgroundColor || '#FFFFFF'}
                onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                className="h-10 w-full"
              />
            </div>
          )}

          {/* Text or Button Content */}
          {(element.type === 'text' || element.type === 'button') && (
            <div>
              <label className="text-xs mb-1 block">
                {element.type === 'text' ? 'Text Content' : 'Button Text'}
              </label>
              <Textarea
                value={element.content || ''}
                onChange={(e) => onUpdate({ content: e.target.value })}
                placeholder={element.type === 'text' ? 'Enter text...' : 'Enter button text...'}
                className="min-h-[100px] resize-y"
              />
            </div>
          )}

          {/* Size Controls */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs mb-1 block">Width</label>
              <Input
                type="number"
                value={element.width}
                onChange={(e) => onUpdate({ width: parseInt(e.target.value) })}
              />
            </div>
            <div>
              <label className="text-xs mb-1 block">Height</label>
              <Input
                type="number"
                value={element.height}
                onChange={(e) => onUpdate({ height: parseInt(e.target.value) })}
              />
            </div>
          </div>

          {/* Text Specific Controls */}
          {element.type === 'text' && (
            <>
              <div>
                <label className="text-xs mb-1 block">Font Family</label>
                <Select 
                  value={element.style.fontFamily}
                  onValueChange={(value) => handleStyleChange('fontFamily', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select font" />
                  </SelectTrigger>
                  <SelectContent>
                    {['Arial', 'Times New Roman', 'Georgia', 'Verdana'].map(font => (
                      <SelectItem key={font} value={font}>{font}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs mb-1 block">Font Size</label>
                <Select
                  value={element.style.fontSize}
                  onValueChange={(value) => handleStyleChange('fontSize', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    {['12px', '14px', '16px', '18px', '24px', '32px'].map(size => (
                      <SelectItem key={size} value={size}>{size}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs mb-1 block">Text Color</label>
                <Input
                  type="color"
                  value={element.style.color}
                  onChange={(e) => handleStyleChange('color', e.target.value)}
                  className="h-10"
                />
              </div>
            </>
          )}

          {/* Button Specific Controls */}
          {element.type === 'button' && (
            <>
              <div>
                <label className="text-xs mb-1 block">Background Color</label>
                <Input
                  type="color"
                  value={element.style.backgroundColor || '#3B82F6'}
                  onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                  className="h-10"
                />
              </div>
              <div>
                <label className="text-xs mb-1 block">Text Color</label>
                <Input
                  type="color"
                  value={element.style.color || '#FFFFFF'}
                  onChange={(e) => handleStyleChange('color', e.target.value)}
                  className="h-10"
                />
              </div>
              <div>
                <label className="text-xs mb-1 block">URL</label>
                <Input
                  type="url"
                  value={element.url || ''}
                  onChange={(e) => onUpdate({ url: e.target.value })}
                  placeholder="https://"
                />
              </div>
            </>
          )}

          {/* Image Specific Controls */}
          {element.type === 'image' && element.src && (
            <div>
              <label className="text-xs mb-1 block">Alt Text</label>
              <Input
                type="text"
                value={element.alt || ''}
                onChange={(e) => onUpdate({ alt: e.target.value })}
                placeholder="Image description..."
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailProperties;