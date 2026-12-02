
import { useEffect, useRef, useState } from "react";
import { Trash2, Sparkles, MessageSquare } from "lucide-react";

import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";

import chatService from "../../services/chatService";
import getApiError from "../../utils/apiError";

import "../../styles/ChatPanel.css";

const ChatPanel = ({ notebookId, notebookTitle, onSourceClick }) => {
  const [messages, setMessages] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

  // Fetch previous conversation when notebook changes
  useEffect(() => {
    let isMounted = true;

    const fetchHistory = async () => {
      try {
        setLoadingHistory(true);
        setError("");

        const history = await chatService.getChatHistory(notebookId);

        if (isMounted) {
          setMessages(
            history.map((message, index) => ({
              id: `${message.timestamp}-${index}`,
              role: message.role,
              content: message.content,
              sources: message.sources || [],
              timestamp: message.timestamp,
            }))
          );
        }
      } catch (err) {
        if (isMounted) {
          setError(getApiError(err));
        }
      } finally {
        if (isMounted) {
          setLoadingHistory(false);
        }
      }
    };

    if (notebookId) {
      fetchHistory();
    }

    return () => {
      isMounted = false;
    };
  }, [notebookId]);

  // Scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Send question to FastAPI
  const handleSend = async (question) => {
    if (!question.trim() || sending || clearing) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
    };

    setMessages((previous) => [...previous, userMessage]);
    setSending(true);
    setError("");

    try {
      const response = await chatService.sendMessage(
        notebookId,
        question
      );

      const assistantMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.answer,
        sources: response.sources || [],
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSending(false);
    }
  };

  // Clear persisted chat history for this notebook
  const handleClearChat = async () => {
    if (messages.length === 0 || sending || clearing) return;

    const confirmed = window.confirm(
      "Are you sure you want to clear this chat history? Your uploaded sources will not be affected."
    );

    if (!confirmed) return;

    try {
      setClearing(true);
      setError("");

      await chatService.clearChatHistory(notebookId);
      setMessages([]);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setClearing(false);
    }
  };

  return (
    <section className="chat-panel">
      <header className="chat-header">
        <div>
          <span className="chat-eyebrow">YOUR AI ASSISTANT</span>
          <h2>Notebook Chat</h2>
          <span className="chat-notebook-title">
            {notebookTitle}
          </span>
        </div>

        <button
          className="new-chat-btn"
          type="button"
          onClick={handleClearChat}
          disabled={loadingHistory || messages.length === 0 || sending || clearing}
          title="Clear conversation history"
        >
          <Trash2 size={16} />
          {clearing ? "Clearing..." : "Clear chat"}
        </button>
      </header>

      <div className="chat-messages">
        {loadingHistory ? (
          <div className="chat-status">
            Loading conversation...
          </div>
        ) : messages.length === 0 ? (
          <div className="chat-welcome">
            <Sparkles size={25} />

            <h3>Welcome to {notebookTitle}!</h3>

            <p>
              Ask questions about your uploaded sources
              and explore your knowledge.
            </p>

            <div className="chat-suggestions">
              <span>GET STARTED</span>

              <button
                type="button"
                onClick={() =>
                  handleSend("Summarize the main ideas in my sources.")
                }
                disabled={sending || clearing}
              >
                <Sparkles size={15} />
                Summarize my sources
              </button>

              <button
                type="button"
                onClick={() =>
                  handleSend("What are the most important concepts?")
                }
                disabled={sending || clearing}
              >
                <MessageSquare size={15} />
                Find important concepts
              </button>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onSourceClick={onSourceClick}
            />
          ))
        )}

        {sending && (
          <div className="chat-status">
            MindVault is thinking...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {error && (
        <div className="chat-error">
          {error}
        </div>
      )}

      <div className="chat-input-area">
        <ChatInput
          onSend={handleSend}
          disabled={sending || clearing || loadingHistory}
        />

        <p>
          MindVault AI can make mistakes. Verify important information.
        </p>
      </div>
    </section>
  );
};

export default ChatPanel;
