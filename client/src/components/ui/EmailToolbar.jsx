import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Save, Undo, Redo, Code, Monitor, Smartphone } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

const EmailToolbar = ({
  onUndo,
  onRedo,
  onSave,
  onExport,
  onPreview,
  onSendEmail,
  isPublic,
  onVisibilityChange,
  canUndo,
  canRedo,
  viewMode,
  onViewModeChange,
  templateName,
  onTemplateNameChange
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/template');
  };

  return (
    <div className="h-14 bg-white border-b flex items-center px-4 justify-between">
      <div className="flex items-center space-x-3">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleBack}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="relative">
          <Input 
            placeholder="Enter template name *"
            value={templateName}
            onChange={(e) => onTemplateNameChange(e.target.value)}
            className="w-48 h-8"
            required
          />
          {!templateName.trim() && (
            <span className="absolute -bottom-4 left-0 text-xs text-red-500">
              Template name is required
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={onUndo} disabled={!canUndo}>
            <Undo className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onRedo} disabled={!canRedo}>
            <Redo className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <Button variant="ghost" size="sm">
          <Code className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={onPreview}>
          Preview
        </Button>
        <Button 
          variant="default" 
          size="sm" 
          onClick={onExport}
          disabled={!templateName.trim()}
          title={!templateName.trim() ? 'Please enter a template name' : 'Export template'}
        >
          Export
        </Button>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">Private</span>
          <Switch
            checked={isPublic}
            onCheckedChange={onVisibilityChange}
          />
          <span className="text-sm text-gray-500">Public</span>
        </div>
        <Button 
          variant="primary" 
          size="sm" 
          onClick={onSendEmail}
          disabled={!templateName.trim()}
          title={!templateName.trim() ? 'Please enter a template name' : 'Send'}
        >
          Send
        </Button>
        <Button 
          variant="default" 
          size="sm" 
          onClick={onSave}
          disabled={!templateName.trim()}
          title={!templateName.trim() ? 'Please enter a template name' : 'Save to GitHub'}
        >
          Save
        </Button>
        <div className="flex items-center border rounded p-1 bg-gray-50">
          <Button 
            variant={viewMode === 'desktop' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('desktop')}
          >
            <Monitor className="h-4 w-4" />
          </Button>
          <Button 
            variant={viewMode === 'mobile' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => onViewModeChange('mobile')}
          >
            <Smartphone className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EmailToolbar;