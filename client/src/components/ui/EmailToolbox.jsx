import React from 'react';
import {
  Image,
  Type,
  Square,
  ArrowUpDown,
  Share2,
  Menu,
  Code,
  Layout,
  Play,
  Timer,
} from 'lucide-react';

const toolItems = [
  { id: 'image', icon: <Image className="w-5 h-5" />, label: 'Image' },
  { id: 'text', icon: <Type className="w-5 h-5" />, label: 'Text' },
  { id: 'button', icon: <Square className="w-5 h-5" />, label: 'Button' },
  { id: 'spacer', icon: <ArrowUpDown className="w-5 h-5" />, label: 'Spacer' },
  { id: 'social', icon: <Share2 className="w-5 h-5" />, label: 'Social Network' },
  { id: 'menu', icon: <Menu className="w-5 h-5" />, label: 'Menu' },
  { id: 'html', icon: <Code className="w-5 h-5" />, label: 'HTML' },
  { id: 'banner', icon: <Layout className="w-5 h-5" />, label: 'Banner' },
  { id: 'video', icon: <Play className="w-5 h-5" />, label: 'Video' },
  { id: 'timer', icon: <Timer className="w-5 h-5" />, label: 'Timer' }
];

const EmailToolbox = ({ onDragStart }) => {
  return (
    <div className="w-16 bg-white border-r flex flex-col">
      {toolItems.map((item) => (
        <div
          key={item.id}
          draggable
          onDragStart={(e) => onDragStart(e, item)}
          className="w-full p-3 hover:bg-gray-50 flex flex-col items-center justify-center gap-1 group relative cursor-move"
        >
          {item.icon}
          <span className="text-xs opacity-0 group-hover:opacity-100 absolute left-full ml-2 bg-gray-800 text-white px-2 py-1 rounded text-sm whitespace-nowrap z-50">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
};

export default EmailToolbox;