import React, { useState } from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';

const StructurePanel = ({ section, onUpdateSection }) => {
  return (
    <Card className="w-64 p-4">
      <Tabs defaultValue="settings">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="styles">Styles</TabsTrigger>
          <TabsTrigger value="data">Data</TabsTrigger>
        </TabsList>
        
        <TabsContent value="settings" className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm">Container {section.id}</span>
              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => onUpdateSection(section.id, { width: section.width - 20 })}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="text-sm w-12 text-center">{section.width}</span>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => onUpdateSection(section.id, { width: section.width + 20 })}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              {section.columns.map((column, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-sm">Column {idx + 1}</span>
                  <div className="flex items-center gap-2">
                    <input 
                      type="text" 
                      value={column.width} 
                      onChange={(e) => {
                        const newColumns = [...section.columns];
                        newColumns[idx].width = e.target.value;
                        onUpdateSection(section.id, { columns: newColumns });
                      }}
                      className="w-16 text-sm border rounded px-2 py-1"
                    />
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        const newColumns = section.columns.filter((_, i) => i !== idx);
                        onUpdateSection(section.id, { columns: newColumns });
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => {
                  const newColumns = [...section.columns, { width: '100%' }];
                  onUpdateSection(section.id, { columns: newColumns });
                }}
              >
                Add Column
              </Button>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="styles" className="space-y-4">
          <div className="space-y-2">
            <div>
              <label className="text-sm">Background Color</label>
              <input 
                type="color" 
                value={section.styles?.backgroundColor || '#ffffff'} 
                onChange={(e) => onUpdateSection(section.id, {
                  styles: { ...section.styles, backgroundColor: e.target.value }
                })}
                className="w-full h-8 rounded"
              />
            </div>
            
            <div>
              <label className="text-sm">Padding</label>
              <div className="grid grid-cols-4 gap-2">
                {['Top', 'Right', 'Bottom', 'Left'].map(side => (
                  <div key={side}>
                    <span className="text-xs">{side}</span>
                    <input 
                      type="number"
                      value={section.styles?.padding?.[side.toLowerCase()] || 0}
                      onChange={(e) => onUpdateSection(section.id, {
                        styles: {
                          ...section.styles,
                          padding: {
                            ...section.styles?.padding,
                            [side.toLowerCase()]: e.target.value
                          }
                        }
                      })}
                      className="w-full border rounded px-2 py-1"
                    />
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <label className="text-sm">Border</label>
              <div className="grid grid-cols-2 gap-2">
                <input 
                  type="number"
                  placeholder="Width"
                  value={section.styles?.border?.width || 0}
                  onChange={(e) => onUpdateSection(section.id, {
                    styles: {
                      ...section.styles,
                      border: { ...section.styles?.border, width: e.target.value }
                    }
                  })}
                  className="border rounded px-2 py-1"
                />
                <input 
                  type="color"
                  value={section.styles?.border?.color || '#000000'}
                  onChange={(e) => onUpdateSection(section.id, {
                    styles: {
                      ...section.styles,
                      border: { ...section.styles?.border, color: e.target.value }
                    }
                  })}
                  className="h-8 rounded"
                />
              </div>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="data" className="space-y-4">
          <div className="space-y-2">
            <div>
              <label className="text-sm">Dynamic Content</label>
              <Select
                value={section.dataSource?.type}
                onValueChange={(value) => onUpdateSection(section.id, {
                  dataSource: { ...section.dataSource, type: value }
                })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select data source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="products">Products</SelectItem>
                  <SelectItem value="articles">Articles</SelectItem>
                  <SelectItem value="users">Users</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm">Data Fields</label>
              <div className="space-y-2">
                {section.dataSource?.fields?.map((field, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      value={field.name}
                      onChange={(e) => {
                        const newFields = [...section.dataSource.fields];
                        newFields[index].name = e.target.value;
                        onUpdateSection(section.id, {
                          dataSource: { ...section.dataSource, fields: newFields }
                        });
                      }}
                      className="flex-1 border rounded px-2 py-1"
                      placeholder="Field name"
                    />
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        const newFields = section.dataSource.fields.filter((_, i) => i !== index);
                        onUpdateSection(section.id, {
                          dataSource: { ...section.dataSource, fields: newFields }
                        });
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  onClick={() => onUpdateSection(section.id, {
                    dataSource: {
                      ...section.dataSource,
                      fields: [...(section.dataSource?.fields || []), { name: '' }]
                    }
                  })}
                >
                  Add Field
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
};

const EmailCanvas = ({
  elements,
  sections,
  onUpdateSection,
  selectedSectionId,
  onSelectSection,
  onDrop
}) => {
  const handleDragOver = (e) => e.preventDefault();

  return (
    <div className="flex">
      {selectedSectionId && (
        <StructurePanel 
          section={sections.find(s => s.id === selectedSectionId)}
          onUpdateSection={onUpdateSection}
        />
      )}
      
      <div className="flex-1 bg-gray-50 p-4 overflow-auto">
        <div className="bg-white rounded-lg shadow mx-auto relative">
          {sections.map((section) => (
            <div
              key={section.id}
              className={`border-2 border-dashed m-2 rounded transition-all ${
                selectedSectionId === section.id ? 'border-blue-500' : 'border-gray-200'
              }`}
              onClick={() => onSelectSection(section.id)}
              onDragOver={handleDragOver}
              onDrop={(e) => onDrop(e, section.id)}
            >
              <div 
                className="grid gap-4" 
                style={{
                  gridTemplateColumns: section.columns.map(col => col.width).join(' ')
                }}
              >
                {section.columns.map((_, colIndex) => (
                  <div key={colIndex} className="min-h-[100px] border border-dashed border-gray-200">
                    {elements
                      .filter(el => el.sectionId === section.id && el.columnIndex === colIndex)
                      .map(element => (
                        // Render your elements here
                        <div key={element.id}>{element.content}</div>
                      ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmailCanvas;