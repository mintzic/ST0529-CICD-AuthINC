import React from 'react';
import TemplateGallery from '@/components/ui/TemplateGallery';

const TemplateGalleryPage = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-foreground">
        Email Template Designer
      </h1>
      <div className="space-y-6">
        <TemplateGallery />
      </div>
    </div>
  );
};

export default TemplateGalleryPage;