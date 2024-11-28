// import React, { useState, useEffect } from 'react';
// import { Card } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { Loader2, Save, Trash } from 'lucide-react';

// const EmailTemplateManager = ({ currentTemplate, onLoadTemplate }) => {
//   const [templates, setTemplates] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [selectedTemplate, setSelectedTemplate] = useState(null);

//   useEffect(() => {
//     loadTemplates();
//   }, []);

//   const loadTemplates = async () => {
//     try {
//       setLoading(true);
//       const response = await fetch('/api/email/templates', {
//         headers: {
//           'site-api-key': 'your-site-api-key'
//         }
//       });
//       const data = await response.json();
//       setTemplates(data);
//     } catch (error) {
//       console.error('Failed to load templates:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const saveTemplate = async () => {
//     try {
//       setLoading(true);
//       const templateData = {
//         userId: 1,  // Replace with actual user ID
//         siteId: 1,  // Replace with actual site ID
//         template: currentTemplate,
//         imageUrl: '/api/placeholder/400/320'
//       };

//       const response = await fetch('/api/email/templates', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'site-api-key': 'your-site-api-key'
//         },
//         body: JSON.stringify(templateData)
//       });

//       if (!response.ok) throw new Error('Failed to save template');
      
//       await loadTemplates();
//     } catch (error) {
//       console.error('Failed to save template:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const deleteTemplate = async (templateId, deleteHash) => {
//     try {
//       setLoading(true);
//       await fetch(`/api/email/templates/${templateId}/${deleteHash}`, {
//         method: 'DELETE',
//         headers: {
//           'site-api-key': 'your-site-api-key'
//         }
//       });
//       await loadTemplates();
//     } catch (error) {
//       console.error('Failed to delete template:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="p-4">
//       <div className="flex justify-between mb-4">
//         <h2 className="text-lg font-semibold">Saved Templates</h2>
//         <Button 
//           onClick={saveTemplate} 
//           disabled={loading}
//           className="flex items-center gap-2"
//         >
//           {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
//           Save Template
//         </Button>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//         {templates.map((template) => (
//           <Card key={template.template_id} className="p-4">
//             <div className="aspect-video mb-2 bg-gray-100 rounded-md overflow-hidden">
//               <img 
//                 src={template.image_url} 
//                 alt="Template preview" 
//                 className="w-full h-full object-cover"
//               />
//             </div>
//             <div className="flex justify-between items-center">
//               <Button
//                 variant="ghost"
//                 onClick={() => onLoadTemplate(template.template_url)}
//               >
//                 Load Template
//               </Button>
//               <Button
//                 variant="ghost"
//                 onClick={() => deleteTemplate(template.template_id, template.deleteHash)}
//               >
//                 <Trash className="h-4 w-4 text-red-500" />
//               </Button>
//             </div>
//           </Card>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default EmailTemplateManager;