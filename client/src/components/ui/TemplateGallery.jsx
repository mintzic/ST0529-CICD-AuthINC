import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { Card } from './card';
import { Input } from './input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';

const TemplateGallery = () => {
  const [searchQuery, setSearchQuery] = useState('');
  
  const suggestedSearches = [
    'Business', 'Cards', 'Flyers', 'Letters', 
    'Education', 'Resumes and Cover Letters', 'Holiday'
  ];

  const featuredTemplates = [
    {
      id: 'blank',
      title: 'Blank document',
      thumbnail: '/api/placeholder/200/280'
    },
    {
      id: 'resume',
      title: 'Playful business resume',
      thumbnail: '/api/placeholder/200/280'
    }
  ];

  const templates = [
    {
      id: 'welcome',
      title: 'Welcome to Word',
      thumbnail: '/api/placeholder/200/280'
    },
    {
      id: 'toc',
      title: 'Insert your first table of contents',
      thumbnail: '/api/placeholder/200/280'
    },
    {
      id: 'calendar',
      title: 'Banner calendar',
      thumbnail: '/api/placeholder/200/280'
    },
    {
      id: 'horizontal',
      title: 'Horizontal calendar',
      thumbnail: '/api/placeholder/200/280'
    },
    {
      id: 'event',
      title: 'Vivid shapes event brochure',
      thumbnail: '/api/placeholder/200/280'
    }
  ];

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-[1200px] mx-auto space-y-8">
        {/* Header */}
        <h1 className="text-2xl font-semibold text-foreground">New</h1>

        {/* Featured Templates */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
          {featuredTemplates.map((template) => (
            <Card 
              key={template.id} 
              className="group cursor-pointer border-0 shadow-none hover:shadow-md transition-shadow"
            >
              <div className="aspect-[3/4] bg-muted mb-2">
                <img
                  src={template.thumbnail}
                  alt={template.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-sm px-2 pb-2">{template.title}</p>
            </Card>
          ))}
        </div>

        {/* Search Section */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search for online templates"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex flex-wrap gap-2">
            <p className="text-sm text-muted-foreground mr-2">Suggested searches:</p>
            {suggestedSearches.map((search) => (
              <button
                key={search}
                className="text-sm text-primary hover:underline"
                onClick={() => setSearchQuery(search)}
              >
                {search}
              </button>
            ))}
          </div>
        </div>

        {/* Template Grid */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
          {templates.map((template) => (
            <Card 
              key={template.id}
              className="group cursor-pointer border-0 shadow-none hover:shadow-md transition-shadow"
            >
              <div className="aspect-[3/4] bg-muted mb-2">
                <img
                  src={template.thumbnail}
                  alt={template.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-sm px-2 pb-2">{template.title}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TemplateGallery;