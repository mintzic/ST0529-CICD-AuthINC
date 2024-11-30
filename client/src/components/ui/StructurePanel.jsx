import React from 'react';
import { X, Plus, Minus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';

export const StructurePanel = ({ section, onUpdateSection, onClose }) => {
  return (
    <Card className="w-80 border-l">
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-medium">Structure</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <Tabs defaultValue="settings" className="p-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="styles">Styles</TabsTrigger>
          <TabsTrigger value="data">Data</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Container 1</span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => onUpdateSection(section.id, { width: section.width - 20 })}>
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-16 text-center">{section.width || 560}px</span>
              <Button variant="outline" size="sm" onClick={() => onUpdateSection(section.id, { width: section.width + 20 })}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-sm text-gray-500">Padding on Desktop</label>
            <div className="grid grid-cols-3 gap-4 place-items-center">
              <Input
                type="number"
                value={section.padding?.top || 0}
                onChange={(e) => onUpdateSection(section.id, { padding: { ...section.padding, top: e.target.value } })}
                className="w-20"
              />
              <div className="flex gap-4">
                <Input
                  type="number"
                  value={section.padding?.left || 0}
                  onChange={(e) => onUpdateSection(section.id, { padding: { ...section.padding, left: e.target.value } })}
                  className="w-20"
                />
                <Input
                  type="number"
                  value={section.padding?.right || 0}
                  onChange={(e) => onUpdateSection(section.id, { padding: { ...section.padding, right: e.target.value } })}
                  className="w-20"
                />
              </div>
              <Input
                type="number"
                value={section.padding?.bottom || 0}
                onChange={(e) => onUpdateSection(section.id, { padding: { ...section.padding, bottom: e.target.value } })}
                className="w-20"
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
};