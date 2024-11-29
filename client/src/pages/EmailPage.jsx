import React from 'react';
import EmailDesigner from '../components/ui/EmailDesigner';

const EmailPage = () => {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-foreground">
        Email Template Designer
      </h1>
      <div className="space-y-6">
        <EmailDesigner />
      </div>
    </div>
  );
};

export default EmailPage;