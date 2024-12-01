import React from "react";
import { FileText, Image, Download, File } from "lucide-react";

const FileIcon = ({ fileType }) => {
  if (!fileType) return <File className="h-5 w-5" />;

  if (fileType.startsWith("image/")) {
    return <Image className="h-5 w-5" />;
  } else if (fileType === "application/pdf") {
    return <FileText className="h-5 w-5" />;
  }
  return <File className="h-5 w-5" />;
};

const FileAttachmentDisplay = ({ attachment, isSupport }) => {
  if (!attachment) return null;

  const { name = "Unknown file", type = "application/octet-stream", size = 0, path = "", metadata } = attachment;

  const isImage = type.startsWith("image/");
  const baseUrl = "http://localhost:3000";
  const downloadUrl = `${baseUrl}/api/tk/files/${metadata?.uniqueName}`;
  const fileSizeInKB = Math.round(size / 1024);
  const fileSizeInMB = Math.round(size / (1024 * 1024));

  return (
    <div className={`mt-2 p-2 ${isSupport ? "bg-blue-400/50" : "bg-gray-100"} rounded-lg`}>
      {isImage ? (
        <div className="space-y-2">
          <div className="relative">
            <img src={downloadUrl} alt={name} className="max-w-[300px] rounded-lg w-full h-auto" loading="lazy" />
          </div>
          <a
            href={downloadUrl}
            download={name}
            className={`flex items-center gap-2 text-sm ${isSupport ? "text-white" : "text-gray-700"} hover:underline`}
          >
            <Download className="h-4 w-4" />
            Download {name} ({fileSizeInMB > 0 ? `${fileSizeInMB} MB` : `${fileSizeInKB} KB`})
          </a>
        </div>
      ) : (
        <a
          href={downloadUrl}
          download={name}
          className={`flex items-center gap-2 ${isSupport ? "text-white" : "text-gray-700"} hover:underline`}
        >
          <FileIcon fileType={type} />
          <span className="text-sm">
            {name} ({fileSizeInMB > 0 ? `${fileSizeInMB} MB` : `${fileSizeInKB} KB`})
          </span>
          <Download className="h-4 w-4" />
        </a>
      )}
    </div>
  );
};

export { FileAttachmentDisplay, FileIcon };
