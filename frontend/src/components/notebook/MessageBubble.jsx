
import { UserRound, Brain, FileText, ExternalLink } from "lucide-react";
import MarkdownRenderer from "./MarkdownRenderer";
import "../../styles/MessageBubble.css";

const MessageBubble = ({ message, onSourceClick }) => {
  const isUser = message.role === "user";

  const groupedSources = Object.values(
    (message.sources || []).reduce((groups, source) => {
      const key = source.document_id || source.source;

      if (!groups[key]) {
        groups[key] = {
          ...source,
          pages: new Set()
        };
      }

      const page = Number(source.page);

      if (Number.isFinite(page)) {
        groups[key].pages.add(page);
      }

      return groups;
    }, {})
  );

  const handlePageClick = (source, page) => {
    console.log("Clicked grouped source:", {
      document_id: source.document_id,
      source: source.source,
      page
    });

    onSourceClick?.({
      ...source,
      page
    });
  };

  return (
    <div className={`message-row ${isUser ? "user-row" : "assistant-row"}`}>
      <div className={`message-avatar ${isUser ? "user-avatar" : "assistant-avatar"}`}>
        {isUser ? <UserRound size={17} /> : <Brain size={17} />}
      </div>

      <div className="message-content">
        <span className="message-sender">
          {isUser ? "You" : "MindVault"}
        </span>

        <div className="message-bubble">
          {isUser ? (
            message.content
          ) : (
            <div className="markdown-content">
            <MarkdownRenderer content={message.content} />
            </div>
          )}
        </div>

        {!isUser && groupedSources.length > 0 && (
          <div className="message-sources">
            <span className="sources-heading">
              Sources ({groupedSources.length})
            </span>

            <div className="sources-list">
              {groupedSources.map((source, index) => {
                const pages = [...source.pages].sort((a, b) => a - b);

                return (
                  <div
                    key={source.document_id || `${source.source}-${index}`}
                    className="source-item"
                  >
                    <FileText size={15} />

                    <span className="source-details">
                      <span className="source-name">
                        {source.source?.split(/[\\/]/).pop() || "Unknown PDF"}
                      </span>

                      <span className="source-page">
                        Pages:{" "}
                        {pages.map((page, pageIndex) => (
                          <button
                            key={page}
                            type="button"
                            onClick={() => handlePageClick(source, page)}
                            title={`Open ${source.source} at page ${page + 1}`}
                          >
                            {page + 1}
                            {pageIndex < pages.length - 1 ? "," : ""}
                          </button>
                        ))}
                      </span>
                    </span>

                    <ExternalLink size={13} />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;

