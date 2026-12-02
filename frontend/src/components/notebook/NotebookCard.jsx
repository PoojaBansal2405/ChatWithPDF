
import { useState, useEffect, useRef } from "react";
import {
  FileText,
  ArrowUpRight,
  MoreHorizontal,
  Trash2
} from "lucide-react";

import "../../styles/NotebookCard.css";

const NotebookCard = ({ notebook, onClick, onDelete }) => {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  // Close dropdown when clicking outside it
  useEffect(() => {
    if (!showMenu) return;

    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showMenu]);

  const handleDelete = (event) => {
    event.stopPropagation();
    setShowMenu(false);
    onDelete(notebook);
  };

  return (
    <article className="notebook-card" onClick={onClick}>
      <div className="notebook-card-top">
        <div
          className="notebook-icon"
          style={{ backgroundColor: notebook.color }}
        >
          {notebook.icon}
        </div>

        <div className="card-menu-wrapper" ref={menuRef}>
          <button
            className="card-more"
            aria-label="More notebook options"
            onClick={(event) => {
              event.stopPropagation();
              setShowMenu((previous) => !previous);
            }}
          >
            <MoreHorizontal size={20} />
          </button>

          {showMenu && (
            <div className="card-dropdown">
              <button
                className="delete-option"
                onClick={handleDelete}
              >
                <Trash2 size={15} />
                Delete notebook
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="notebook-card-content">
        <h3>{notebook.title}</h3>
        <p>{notebook.description}</p>
      </div>

      <div className="notebook-card-footer">
        <span>
          <FileText size={15} />
          {notebook.sources} sources
        </span>

        <ArrowUpRight size={18} className="card-arrow" />
      </div>
    </article>
  );
};

export default NotebookCard;
