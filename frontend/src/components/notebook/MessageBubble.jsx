
import { UserRound, Brain, FileText, ExternalLink } from "lucide-react";
import "../../styles/MessageBubble.css";

const MessageBubble = ({ message, onSourceClick }) => {
  const isUser = message.role === "user";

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
          {message.content}
        </div>

         {!isUser && message.sources?.length > 0 && (
          <div className="message-sources">
            <span className="sources-heading">
              Sources ({message.sources.length})
            </span>

            <div className="sources-list">
              {message.sources.map((source, index) => (
                <button
                  key={`${source.source}-${source.page}-${index}`}
                  className="source-item"
                  onClick={() => onSourceClick?.(source)}
                >
                  <FileText size={15} />

                  <span className="source-details">
                    <span className="source-name">
                      {source.source.split(/[\\/]/).pop()}
                    </span>

                    <span className="source-page">
                      Page {Number(source.page) + 1}
                    </span>
                  </span>

                  <ExternalLink size={13} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
