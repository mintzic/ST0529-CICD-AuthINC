import React from 'react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

const EmailProperties = ({ element, onUpdate }) => {
  if (!element) {
    return (
      <div className="w-80 border-l border-gray-200 bg-white p-4">
        <h3 className="text-sm font-medium mb-4">General Settings</h3>
        <Card>
          <CardContent className="space-y-4">
            <div>
              <label className="text-xs mb-1">Background Color</label>
              <Input type="color" value="#f6f6f6" onChange={() => {}} />
            </div>
            <div>
              <label className="text-xs mb-1">Message Content Width</label>
              <Input 
                type="number" 
                value="600" 
                onChange={() => {}}
                className="w-full"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-xs">Responsive Design</label>
              <Switch 
                checked={true}
                onCheckedChange={() => {}}
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-xs">Custom List Styles</label>
              <Switch 
                checked={false}
                onCheckedChange={() => {}}
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-xs">Right to Left Text</label>
              <Switch 
                checked={false}
                onCheckedChange={() => {}}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-80 border-l border-gray-200 bg-white p-4">
      <h3 className="text-sm font-medium mb-4">Element Settings</h3>
      <Card>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs mb-1">X</label>
              <Input
                type="number"
                value={element.x}
                onChange={(e) => onUpdate({ x: parseInt(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-xs mb-1">Y</label>
              <Input
                type="number"
                value={element.y}
                onChange={(e) => onUpdate({ y: parseInt(e.target.value) })}
                className="w-full"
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
                className="w-full"
              />
            </div>
            <div>
              <label className="text-xs mb-1">Height</label>
              <Input
                type="number"
                value={element.height}
                onChange={(e) => onUpdate({ height: parseInt(e.target.value) })}
                className="w-full"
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
                    {['Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Verdana'].map(font => (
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
                    {['12px', '14px', '16px', '18px', '20px', '24px', '32px'].map(size => (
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
                  className="w-full"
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
                  className="w-full"
                />
              </div>
              <div>
                <label className="text-xs mb-1">Link URL</label>
                <Input
                  type="text"
                  value={element.url}
                  onChange={(e) => onUpdate({ url: e.target.value })}
                  className="w-full"
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailProperties;