import React, { useState, useReducer, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import EmailToolbox from "./EmailToolbox";
import EmailCanvas from "./EmailCanvas";
import EmailProperties from "./EmailProperties";
import EmailToolbar from "./EmailToolbar";
import EmailPreview from "./EmailPreview";
import { historyReducer } from "../history";
import { githubService } from "@/services/githubService";

const EmailDesigner = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { template, recipientEmail, emailSubject } = location.state || {};


  useEffect(() => {
    if (!recipientEmail) {
      console.log('No recipient email found, redirecting to templates');
      navigate('/template');
    }
  }, [recipientEmail, navigate]);

  const [history, dispatch] = useReducer(historyReducer, {
    past: [],
    present: [],
    future: [],
  });

  const [selectedElementId, setSelectedElementId] = useState(null);
  const [gridEnabled, setGridEnabled] = useState(true);
  const [gridSize] = useState(20);
  const [viewMode, setViewMode] = useState("desktop");
  const [backgroundColor, setBackgroundColor] = useState("#FFFFFF");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isPublic, setIsPublic] = useState(false);
  const [templateName, setTemplateName] = useState(template?.title || "");

  useEffect(() => {
    
    // Test GitHub connection when component mounts
    const testGitHubConnection = async () => {
      try {
        await githubService.testConnection();
        console.log("Successfully connected to GitHub repository");
      } catch (error) {
        console.error("Failed to connect to GitHub:", error);
        alert("Failed to connect to GitHub repository. Please check your token and permissions.");
      }
    };

    testGitHubConnection();
  }, []);

  const handleDragStart = (e, item) => {
    e.dataTransfer.setData("application/json", JSON.stringify(item));
  };

  const handleDrop = (x, y, e) => {
    try {
      const item = JSON.parse(e.dataTransfer.getData("application/json"));
      const newElement = {
        id: `${item.id}-${Date.now()}`,
        type: item.id,
        x: gridEnabled ? Math.round(x / gridSize) * gridSize : x,
        y: gridEnabled ? Math.round(y / gridSize) * gridSize : y,
        width: "100%",
        height: item.id === "image" ? 300 : item.id === "button" ? 40 : "auto",
        content: item.id === "text" ? "Edit this text" : "New Button",
        style: {
          fontFamily: "Arial",
          fontSize: "16px",
          color: item.id === "button" ? "#FFFFFF" : "#000000",
          backgroundColor: item.id === "button" ? "#3B82F6" : undefined,
          textAlign: "left",
        },
      };

      if (item.id === "button") {
        newElement.style = {
          ...newElement.style,
          padding: "8px 16px",
          borderRadius: "4px",
          cursor: "pointer",
        };
      }

      dispatch({ type: "ADD_ELEMENT", element: newElement });
      setSelectedElementId(newElement.id);
    } catch (error) {
      console.error("Error adding element:", error);
    }
  };

  const handleElementUpdate = (elementId, updates) => {
    if (!elementId) return;
    if (updates.deleted) {
      dispatch({ type: "DELETE_ELEMENT", elementId });
      setSelectedElementId(null);
    } else {
      dispatch({ type: "UPDATE_ELEMENT", elementId, updates });
    }
  };

  const handleSave = async () => {
    try {
      if (!templateName.trim()) {
        alert("Please enter a template name");
        return;
      }

      const html = generateTemplateHtml();
      const fileName = templateName.trim().replace(/\s+/g, "_").toLowerCase();

      // Save to appropriate GitHub repository based on visibility
      await githubService.saveTemplate(fileName, html, isPublic);

      // Save to database
      const response = await fetch("http://localhost:3000/api/m/templates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: 1,
          siteId: 1,
          template_url: `templates/${fileName}.html`,
          template_name: templateName.trim(),
          visibility: isPublic,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to save template to database");
      }

      const data = await response.json();
      console.log("Template saved:", data);
      alert(`Template saved successfully to ${isPublic ? "public" : "private"} repository!`);
    } catch (error) {
      console.error("Error saving template:", error);
      alert(`Failed to save template: ${error.message}`);
    }
  };

  const handleSendEmail = async () => {
    try {
      if (!templateName.trim()) {
        alert("Please enter a template name");
        return;
      }

      const html = generateTemplateHtml();
      const fileName = templateName.trim().replace(/\s+/g, "_").toLowerCase();

      // Save to appropriate GitHub repository based on visibility
      await githubService.saveTemplate(fileName, html, isPublic);

      // Send email
      const response = await fetch("http://localhost:3000/api/m/sendC", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: recipientEmail,
          subject: emailSubject,
          template: html,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to send email");
      }

      alert("Email sent successfully!");
      navigate("/template");
    } catch (error) {
      console.error("Error sending email:", error);
      alert(`Failed to send email: ${error.message}`);
    }
  };

  const handleExport = () => {
    // Check for template name
    if (!templateName.trim()) {
      alert("Please enter a template name before exporting");
      return;
    }

    const html = generateTemplateHtml();

    // Create blob and download with template name
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${templateName.trim()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generateTemplateHtml = () => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Email Template</title>
          <style>
            body { margin: 0; padding: 0; font-family: Arial, sans-serif; }
            .email-container { 
              max-width: ${viewMode === "desktop" ? "600px" : "320px"}; 
              margin: 0 auto; 
              padding: 20px;
              background-color: ${backgroundColor};
            }
            .button { display: inline-block; text-decoration: none; border-radius: 4px; }
          </style>
        </head>
        <body>
          <div class="email-container">
            ${history.present
              .map((element) => {
                switch (element.type) {
                  case "text":
                    return `<div style="
                    margin: 10px 0;
                    color: ${element.style.color || "#000000"};
                    font-family: ${element.style.fontFamily || "Arial"};
                    font-size: ${element.style.fontSize || "16px"};
                    text-align: ${element.style.textAlign || "left"};
                  ">${element.content}</div>`;

                  case "button":
                    return `<div style="text-align: ${element.style.textAlign || "left"}; margin: 10px 0;">
                    <a href="${element.url || "#"}" 
                      class="button" 
                      style="
                        background-color: ${element.style.backgroundColor || "#3B82F6"};
                        color: ${element.style.color || "#FFFFFF"};
                        padding: 12px 24px;
                        width: ${element.width}px;
                        height: ${element.height}px;
                        line-height: ${element.height}px;
                        display: inline-block;
                        text-decoration: none;
                        text-align: center;
                      ">${element.content}</a>
                  </div>`;

                  case "image":
                    return `<div style="margin: 10px 0;">
                    <img 
                      src="${element.src}" 
                      alt="${element.alt || ""}" 
                      style="
                        width: 100%;
                        height: 300px;
                        object-fit: cover;
                      "
                    />
                  </div>`;

                  default:
                    return "";
                }
              })
              .join("\n")}
          </div>
        </body>
      </html>
    `;
  };

  return (
    <div className="flex flex-col h-screen">
      <EmailToolbar
        onUndo={() => dispatch({ type: "UNDO" })}
        onRedo={() => dispatch({ type: "REDO" })}
        onSave={handleSave}
        onExport={handleExport}
        onPreview={() => setIsPreviewOpen(true)}
        onSendEmail={handleSendEmail}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        gridEnabled={gridEnabled}
        onToggleGrid={() => setGridEnabled(!gridEnabled)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        isPublic={isPublic}
        onVisibilityChange={setIsPublic}
        templateName={templateName}
        onTemplateNameChange={setTemplateName}
      />

      <div className="flex flex-1 overflow-hidden">
        <EmailToolbox onDragStart={handleDragStart} />

        <EmailCanvas
          elements={history.present}
          selectedId={selectedElementId}
          onSelect={setSelectedElementId}
          onDrop={handleDrop}
          onElementUpdate={handleElementUpdate}
          gridEnabled={gridEnabled}
          gridSize={gridSize}
          viewMode={viewMode}
          backgroundColor={backgroundColor}
        />

        {!selectedElementId ? (
          <EmailProperties
            element={{ type: "canvas", style: { backgroundColor } }}
            onUpdate={(updates) => {
              if (updates.style?.backgroundColor) {
                setBackgroundColor(updates.style.backgroundColor);
              }
            }}
          />
        ) : (
          <EmailProperties
            element={history.present.find((el) => el.id === selectedElementId)}
            onUpdate={(updates) => handleElementUpdate(selectedElementId, updates)}
          />
        )}
      </div>

      <EmailPreview
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        elements={history.present}
        backgroundColor={backgroundColor}
        viewMode={viewMode}
      />
    </div>
  );
};

export default EmailDesigner;
