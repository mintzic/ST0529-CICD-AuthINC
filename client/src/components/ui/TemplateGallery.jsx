import React, { useState, useEffect } from 'react';
import { Search, Plus } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';

import axios from 'axios';

const TemplateGallery = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [userTemplates, setUserTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const suggestedSearches = [
    'Business', 'Cards', 'Flyers', 'Letters',
    'Education', 'Resumes and Cover Letters', 'Holiday'
  ];

  useEffect(() => {
    const fetchUserTemplates = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get('http://localhost:3000/api/email/templates', {
          params: {
            userId: 1,
            siteId: 1
          }
        });
        setUserTemplates(response.data);
      } catch (error) {
        console.error('Error fetching templates:', error);
        setError('Failed to load templates. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserTemplates();
  }, []);

  const handleCreateNew = () => {
    handleTemplateClick({ id: 'blank', title: 'Blank document' });
  };

  const handleTemplateClick = (template) => {
    setSelectedTemplate(template);
    setShowEmailDialog(true);
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (recipientEmail && emailSubject) {
      navigate('/e', {
        state: {
          template: selectedTemplate,
          recipientEmail,
          emailSubject
        }
      });
      setShowEmailDialog(false);
      setSelectedTemplate(null);
      setRecipientEmail('');
      setEmailSubject('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex gap-8">
          {/* Left Side - New Template Section */}
          <div className="flex-1 space-y-8">
            <h1 className="text-xl font-semibold text-gray-900">New</h1>

            {/* Create New Template Card */}
            <div className="grid grid-cols-2 gap-6">
              <Card 
                onClick={handleCreateNew}
                className="group cursor-pointer bg-white hover:shadow-md transition-shadow border-2 border-dashed border-gray-200"
              >
                <div className="aspect-[3/4] flex flex-col items-center justify-center text-gray-500 hover:text-gray-700">
                  <Plus className="h-8 w-8 mb-2" />
                  <p className="text-sm font-medium">Create New</p>
                </div>
              </Card>
            </div>

            {/* Search Section */}
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search for online templates"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full bg-white border-gray-300"
                />
              </div>
              
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-sm text-gray-500">Suggested searches:</span>
                {suggestedSearches.map((search) => (
                  <button
                    key={search}
                    className="text-sm text-blue-600 hover:underline"
                    onClick={() => setSearchQuery(search)}
                  >
                    {search}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side - User Templates */}
          <div className="w-1/2 space-y-6">
            <h2 className="text-xl font-semibold text-gray-900">Your Templates</h2>
            
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
              </div>
            ) : error ? (
              <div className="text-center py-8 bg-white rounded-lg border-2 border-red-100">
                <p className="text-red-500">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-2 text-blue-600 hover:underline text-sm"
                >
                  Try again
                </button>
              </div>
            ) : userTemplates.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {userTemplates.map((template) => (
                  <Card 
                    key={template.template_id}
                    onClick={() => handleTemplateClick(template)}
                    className="cursor-pointer hover:shadow-md transition-shadow"
                  >
                    <div className="p-3 space-y-1">
                      <p className="text-sm font-medium text-gray-900">{template.template_name}</p>
                      <p className="text-xs text-gray-500">
                        Modified {new Date(template.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-white rounded-lg border-2 border-dashed border-gray-200">
                <p className="text-gray-500">No templates yet</p>
                <button
                  onClick={handleCreateNew}
                  className="mt-2 text-blue-600 hover:underline text-sm"
                >
                  Create your first template
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Email Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Who would you like to send this template to?</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="recipientEmail">Recipient Email</Label>
              <Input
                id="recipientEmail"
                type="email"
                required
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="Enter recipient's email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="emailSubject">Email Subject</Label>
              <Input
                id="emailSubject"
                required
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="Enter email subject"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setShowEmailDialog(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Continue to Editor
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TemplateGallery;