
import { useRef, useState } from "react";
import {
  FileText,
  Upload,
  Plus,
  Trash2,
  Files
} from "lucide-react";

import "../../styles/SourcePanel.css";

const SourcePanel = ({
  sources,
  onUpload,
  onDelete,
  loading,
  uploading,
  deletingId,
  error
}) => {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList) => {
    const pdfFiles = Array.from(fileList).filter(
      (file) =>
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf")
    );

    if (pdfFiles.length > 0) {
      onUpload(pdfFiles);
    }
  };

  const handleFileChange = (event) => {
    handleFiles(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    if (!uploading) {
      handleFiles(event.dataTransfer.files);
    }
  };

  return (
    <aside className="source-panel">
      <div className="source-header">
        <div>
          <span className="source-eyebrow">YOUR KNOWLEDGE BASE</span>
          <h2>Sources</h2>
        </div>

        <span className="source-count">{sources.length}</span>
      </div>

      <div
        className={`upload-area ${isDragging ? "dragging" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!uploading) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <div className="upload-icon">
          <Upload size={21} />
        </div>

        <strong>
          {uploading ? "Uploading PDFs..." : "Upload your sources"}
        </strong>

        <p>Drop PDF files here or browse your device.</p>

        <button
          type="button"
          disabled={uploading || loading}
          onClick={() => fileInputRef.current?.click()}
        >
          <Plus size={15} />
          {uploading ? "Uploading..." : "Add PDFs"}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          hidden
          disabled={uploading || loading}
          onChange={handleFileChange}
        />
      </div>

      {error && (
        <p className="source-error">{error}</p>
      )}

      <div className="source-list-heading">
        <span>UPLOADED FILES</span>
        <Files size={16} />
      </div>

      {loading ? (
        <p className="no-sources">Loading sources...</p>
      ) : sources.length > 0 ? (
        <div className="source-list">
          {sources.map((source) => (
            <div className="source-item" key={source.id}>
              <div className="pdf-icon">
                <FileText size={19} />
              </div>

              <div className="source-info">
                <strong title={source.name}>{source.name}</strong>
                <span>{source.chunkCount} chunks</span>
              </div>

              <button
                type="button"
                className="delete-source-btn"
                aria-label={`Remove ${source.name}`}
                disabled={deletingId === source.id || uploading}
                onClick={() => onDelete(source.id)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-sources">
          <FileText size={25} />
          <p>No sources added yet</p>
          <span>Upload PDFs to start asking questions.</span>
        </div>
      )}

      <div className="source-footer">
        <span>PDF documents only</span>
        <span>10 MB max per file</span>
      </div>
    </aside>
  );
};

export default SourcePanel;

