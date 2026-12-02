
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, BookOpen, X, Trash2 } from "lucide-react";

import Sidebar from "../components/layout/Sidebar";
import NotebookCard from "../components/notebook/NotebookCard";

import notebookService from "../services/notebookService";
import getApiError from "../utils/apiError";

import "../styles/Dashboard.css";

const notebookColors = ["#E9E3FA", "#DDF0EC", "#FCEAD9", "#F8E1E9"];
const notebookIcons = ["✦", "⌘", "◇", "✧"];

const Dashboard = () => {
  const [notebooks, setNotebooks] = useState([]);
  const [search, setSearch] = useState("");
  const [activeView, setActiveView] = useState("all");

  const [deleting, setDeleting] = useState(false);
  const [selectedNotebook, setSelectedNotebook] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [createError, setCreateError] = useState("");

  const navigate = useNavigate();

  // Fetch notebooks when Dashboard first loads
  useEffect(() => {
    const fetchNotebooks = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await notebookService.getAllNotebooks();

        // Support both array and { notebooks: [...] } responses
        const notebookList = Array.isArray(data)
          ? data
          : data?.notebooks;

        if (!Array.isArray(notebookList)) {
          throw new Error("Invalid response received from the server.");
        }

        setNotebooks(notebookList);
      } catch (err) {
        setError(getApiError(err));
      } finally {
        setLoading(false);
      }
    };

    fetchNotebooks();
  }, []);

  // Search notebooks by title
  const filteredNotebooks = notebooks.filter((notebook) =>
    notebook.title.toLowerCase().includes(search.toLowerCase())
  );

  // Sort recent notebooks by creation date
  const displayedNotebooks =
    activeView === "recent"
      ? [...filteredNotebooks].sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        )
      : filteredNotebooks;

  // Create notebook in the backend
  const createNotebook = async (event) => {
    event.preventDefault();

    const title = newTitle.trim();

    if (!title || creating) return;

    try {
      setCreating(true);
      setCreateError("");

      const createdNotebook =
        await notebookService.createNotebook({ title });

      setNotebooks((previous) => [
        createdNotebook,
        ...previous,
      ]);

      setNewTitle("");
      setShowModal(false);
      setActiveView("all");
      setSearch("");
    } catch (err) {
      setCreateError(getApiError(err));
    } finally {
      setCreating(false);
    }
  };

  // Open delete confirmation modal
  const openDeleteModal = (notebook) => {
    setSelectedNotebook(notebook);
    setDeleteError("");
  };

  // Close delete confirmation modal
  const closeDeleteModal = () => {
    if (deleting) return;

    setSelectedNotebook(null);
    setDeleteError("");
  };

  // Delete notebook after confirmation
  const confirmDeleteNotebook = async () => {
    if (!selectedNotebook || deleting) return;

    try {
      setDeleting(true);
      setDeleteError("");
      setError("");

      await notebookService.deleteNotebook(
        selectedNotebook.notebook_id
      );

      setNotebooks((previous) =>
        previous.filter(
          (item) =>
            item.notebook_id !== selectedNotebook.notebook_id
        )
      );

      setSelectedNotebook(null);
    } catch (err) {
      setDeleteError(getApiError(err));
    } finally {
      setDeleting(false);
    }
  };

  // Open create notebook modal
  const openCreateModal = () => {
    setCreateError("");
    setNewTitle("");
    setShowModal(true);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar
        onCreateNotebook={openCreateModal}
        activeView={activeView}
        onViewChange={setActiveView}
      />

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> My notebooks
          </div>

          <div className="topbar-label">
            <BookOpen size={16} />
            Personal workspace
          </div>
        </header>

        <section className="dashboard-content">
          <div className="welcome-section">
            <span className="eyebrow">
              YOUR PERSONAL KNOWLEDGE HUB
            </span>

            <h1>
              Everything you learn,
              <br />
              <span>in one place.</span>
            </h1>

            <p>
              Bring your documents together, explore ideas,
              and have meaningful conversations with your knowledge.
            </p>
          </div>

          <div className="dashboard-toolbar">
            <div className="search-wrapper">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search your notebooks..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <button
              className="toolbar-create-btn"
              onClick={openCreateModal}
            >
              <Plus size={18} />
              Create notebook
            </button>
          </div>

          <div className="section-heading">
            <div>
              <h2>
                {activeView === "recent"
                  ? "Recent notebooks"
                  : "Your notebooks"}
              </h2>

              <p>
                {displayedNotebooks.length} notebooks in your workspace
              </p>
            </div>
          </div>

          {loading ? (
            <div className="empty-state">
              <p>Loading your notebooks...</p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <h3>Couldn't load notebooks</h3>
              <p>{error}</p>

              <button onClick={() => window.location.reload()}>
                Try again
              </button>
            </div>
          ) : displayedNotebooks.length > 0 ? (
            <div className="notebook-grid">
              {displayedNotebooks.map((notebook, index) => (
                <NotebookCard
                  key={notebook.notebook_id}
                  notebook={{
                    ...notebook,
                    id: notebook.notebook_id,
                    description:
                      "Your knowledge space. Explore your sources and ideas.",
                    sources: notebook.source_count ?? 0,
                    color: notebookColors[index % notebookColors.length],
                    icon: notebookIcons[index % notebookIcons.length],
                  }}
                  onDelete={openDeleteModal}
                  onClick={() =>
                    navigate(`/notebook/${notebook.notebook_id}`)
                  }
                />
              ))}

              <button
                className="add-notebook-card"
                onClick={openCreateModal}
              >
                <div className="add-icon">
                  <Plus size={24} />
                </div>

                <strong>Create a notebook</strong>
                <span>Start organizing something new</span>
              </button>
            </div>
          ) : (
            <div className="empty-state">
              <BookOpen size={30} />

              <h3>
                {search ? "No notebooks found" : "No notebooks yet"}
              </h3>

              <p>
                {search
                  ? "Try another search or create a new notebook."
                  : "Create your first notebook to get started."}
              </p>

              <button onClick={openCreateModal}>
                <Plus size={17} />
                Create notebook
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Create Notebook Modal */}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => !creating && setShowModal(false)}
        >
          <form
            className="create-modal"
            onSubmit={createNotebook}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              disabled={creating}
              onClick={() => setShowModal(false)}
            >
              <X size={19} />
            </button>

            <div className="modal-icon">
              <BookOpen size={23} />
            </div>

            <h2>Create a notebook</h2>
            <p>Give your new knowledge space a name.</p>

            <input
              autoFocus
              type="text"
              placeholder="e.g. Operating Systems"
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              maxLength={100}
            />

            {createError && (
              <p className="error-message">{createError}</p>
            )}

            <button
              type="submit"
              className="modal-submit"
              disabled={!newTitle.trim() || creating}
            >
              {creating ? "Creating..." : "Create notebook"}
            </button>
          </form>
        </div>
      )}

      {/* Delete Notebook Confirmation Modal */}
      {selectedNotebook && (
        <div
          className="modal-overlay"
          onClick={closeDeleteModal}
        >
          <div
            className="create-modal delete-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              disabled={deleting}
              onClick={closeDeleteModal}
              aria-label="Close delete confirmation"
            >
              <X size={19} />
            </button>

            <div className="modal-icon delete-modal-icon">
              <Trash2 size={23} />
            </div>

            <h2>Delete notebook?</h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>{selectedNotebook.title}</strong>?
              This will also delete its documents and chat history.
              This action cannot be undone.
            </p>

            {deleteError && (
              <p className="error-message">{deleteError}</p>
            )}

            <div className="delete-modal-actions">
              <button
                type="button"
                className="delete-cancel-btn"
                disabled={deleting}
                onClick={closeDeleteModal}
              >
                Cancel
              </button>

              <button
                type="button"
                className="delete-confirm-btn"
                disabled={deleting}
                onClick={confirmDeleteNotebook}
              >
                {deleting ? "Deleting..." : "Delete notebook"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
