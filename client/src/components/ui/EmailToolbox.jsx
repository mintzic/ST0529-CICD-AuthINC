import React from 'react';
import { 
  Type, 
  Image, 
  Layout, 
  Columns, 
  Grid2x2, 
  AlertCircle 
} from 'lucide-react';
import { Button } from './button';
import { Card } from './card';

const toolItems = [
  { id: 'text', icon: <Type />, label: 'Text Block' },
  { id: 'image', icon: <Image />, label: 'Image Upload' },
  { id: 'layout', icon: <Layout />, label: 'Container' },
  { id: 'columns', icon: <Columns />, label: '2 Columns' },
  { id: 'grid', icon: <Grid2x2 />, label: 'Grid Layout' },
  { id: 'button', icon: <AlertCircle />, label: 'Button' }
];

const EmailToolbox = ({ onDragStart, onTemplateSelect }) => {
  const templates = [
    { id: 'newsletter', name: 'Newsletter' },
    { id: 'welcome', name: 'Welcome Email' },
    { id: 'promo', name: 'Promotion' }
  ];

  return (
    <div className="w-64 border-r border-gray-200 bg-white p-4">
      <div className="space-y-6">
        <section>
          <h3 className="text-sm font-medium mb-3">Elements</h3>
          <div className="grid gap-2">
            {toolItems.map((item) => (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => onDragStart(e, item)}
                className="flex items-center gap-2 p-2 border rounded hover:bg-gray-50 cursor-move"
              >
                {item.icon}
                <span className="text-sm">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-medium mb-3">Templates</h3>
          <div className="space-y-2">
            {templates.map((template) => (
              <Button
                key={template.id}
                variant="outline"
                onClick={() => onTemplateSelect(template.id)}
                className="w-full justify-start text-left"
              >
                {template.name}
              </Button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default EmailToolbox;