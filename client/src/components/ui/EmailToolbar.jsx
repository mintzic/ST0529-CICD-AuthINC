import React from 'react';
import { Undo, Redo, Save, Download, Grid } from 'lucide-react';
import { Button } from './button';

const EmailToolbar = ({
  onUndo,
  onRedo,
  onSave,
  onExport,
  canUndo,
  canRedo,
  gridEnabled,
  onToggleGrid
}) => {
  return (
    <div className="h-12 border-b border-gray-200 bg-white px-4 flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onUndo}
          disabled={!canUndo}
        >
          <Undo className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onRedo}
          disabled={!canRedo}
        >
          <Redo className="h-4 w-4" />
        </Button>
        <div className="w-px h-6 bg-gray-200 mx-2" />
        <Button
          variant="outline"
          size="sm"
          onClick={onToggleGrid}
        >
          <Grid className="h-4 w-4" />
          {gridEnabled ? 'Hide Grid' : 'Show Grid'}
        </Button>
      </div>
      
      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onSave}
        >
          <Save className="h-4 w-4 mr-2" />
          Save
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={onExport}
        >
          <Download className="h-4 w-4 mr-2" />
          Export HTML
        </Button>
      </div>
    </div>
  );
};

export default EmailToolbar;