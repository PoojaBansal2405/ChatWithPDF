
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { ArrowLeft, PanelRightClose, X } from "lucide-react";

import ChatPanel from "../components/notebook/ChatPanel";
import SourcePanel from "../components/notebook/SourcePanel";

import documentService from "../services/documentService";
import notebookService from "../services/notebookService";

import "../styles/Notebook.css";

const Notebook = () => {
  const { notebookId } = useParams();

  const [notebookTitle, setNotebookTitle] = useState("My Notebook");
  const [sources, setSources] = useState([]);
  const [showSources, setShowSources] = useState(true);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  
  const [selectedPdf, setSelectedPdf] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  
  // Fetch notebook details and its existing documents
  useEffect(() => {
    const fetchNotebookData = async () => {
      try {
        setLoading(true);
        setError("");

        const [notebook, documentsResponse] = await Promise.all([
          notebookService.getNotebook(notebookId),
          documentService.getAllDocuments(notebookId)
        ]);

        setNotebookTitle(notebook.title);
        setSources(
          documentsResponse.documents.map((document) => ({
            id: document.document_id,
            name: document.filename,
            chunkCount: document.chunk_count
          }))
        );
      } catch (err) {
        setError(
          err.response?.data?.detail || "Failed to load notebook data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchNotebookData();
  }, [notebookId]);

  // Upload PDFs
  const handleUpload = async (files) => {
    try {
      setUploading(true);
      setError("");

      for (const file of files) {
        await documentService.uploadDocument(notebookId, file);
      }

      const response = await documentService.getAllDocuments(notebookId);

      setSources(
        response.documents.map((document) => ({
          id: document.document_id,
          name: document.filename,
          chunkCount: document.chunk_count
        }))
      );
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to upload document."
      );

      // Refresh in case some files uploaded before an error occurred
      try {
        const response = await documentService.getAllDocuments(notebookId);
        setSources(
          response.documents.map((document) => ({
            id: document.document_id,
            name: document.filename,
            chunkCount: document.chunk_count
          }))
        );
      } catch {
        // Preserve the original upload error
      }
    } finally {
      setUploading(false);
    }
  };

  // Delete a PDF
  const handleDelete = async (documentId) => {
    try {
      setDeletingId(documentId);
      setError("");

      await documentService.deleteDocument(notebookId, documentId);

      setSources((previous) =>
        previous.filter((source) => source.id !== documentId)
      );
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to delete document."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSourceClick = async(source) =>{
    try{
      if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
    }
      setPdfLoading(true);
      setError("");

      setSelectedPdf(source);
      setPdfUrl(null);

      const pdfBlob = await documentService.getDocumentFile(
        notebookId,
        source.document_id
      );
      
       const url = URL.createObjectURL(pdfBlob);
       setPdfUrl(url);
    }catch (err) {
   
      setError("Failed to open source PDF.");
      setSelectedPdf(null);
    }finally {
    setPdfLoading(false);

    }
  }

  return (
    <div className="notebook-workspace">
      <header className="workspace-header">
        <div className="workspace-breadcrumb">
          <Link to="/" className="back-to-dashboard">
            <ArrowLeft size={17} />
            <span>My notebooks</span>
          </Link>

          <span className="breadcrumb-divider">/</span>

          <div className="current-notebook">
            <span className="notebook-status-dot" />
            <strong>{notebookTitle}</strong>
          </div>
        </div>

        <button
          type="button"
          className="toggle-sources-btn"
          onClick={() => setShowSources((previous) => !previous)}
          aria-label={showSources ? "Hide sources" : "Show sources"}
        >
          <PanelRightClose size={18} />
          <span>{showSources ? "Hide sources" : "Show sources"}</span>
        </button>
      </header>

      <div className="workspace-content">
        <ChatPanel
          notebookId={notebookId}
          notebookTitle={notebookTitle}
          onSourceClick={handleSourceClick}
        />
        
        {selectedPdf && (
  <div className="pdf-viewer">
    <div className="pdf-viewer-header">
      <h3>{selectedPdf.source?.split(/[\\/]/).pop() || "Source PDF"}</h3>

      <button
        type="button"
        onClick={() => {
          if(pdfUrl){
          URL.revokeObjectURL(pdfUrl);
          }
          setPdfUrl(null);
          setSelectedPdf(null);
        }}
        aria-label="close PDF viewer"
        title="close PDF"
      >
        <X size={18}/>
      </button>
    </div>

    {pdfLoading ? (
      <p>Loading PDF...</p>
    ) : pdfUrl ? (
      <iframe
        src={`${pdfUrl}#page=${Number(selectedPdf.page) + 1}`}
        title="Source PDF"
        width="100%"
        
      />
    ) : null}
  </div>
)}
        {showSources && (
          <SourcePanel
            sources={sources}
            onUpload={handleUpload}
            onDelete={handleDelete}
            loading={loading}
            uploading={uploading}
            deletingId={deletingId}
            error={error}
          />
        )}
      </div>
    </div>
  );
};

export default Notebook;

