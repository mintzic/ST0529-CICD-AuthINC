import React from 'react';
import { Button } from './button';
import {
  ArrowLeft,
  Save,
  Undo,
  Redo,
  Code,
  Monitor,
  Smartphone,
  Download,
  Share2,
  HelpCircle,
} from 'lucide-react';

const EmailToolbar = ({
  onUndo,
  onRedo,
  onSave,
  onExport,
  canUndo,
  canRedo,
  gridEnabled,
  onToggleGrid,
  viewMode,
  onViewModeChange
}) => {
  return (
    <div className="h-14 bg-white border-b flex items-center px-4 justify-between">
      <div className="flex items-center space-x-3">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <input 
          type="text"
          placeholder="Empty template"
          className="px-3 py-1.5 border rounded text-sm w-48"
        />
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
        <Button variant="outline" size="sm">Preview</Button>
        <Button variant="default" size="sm" onClick={onExport}>Export</Button>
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