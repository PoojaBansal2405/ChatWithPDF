
import { useState } from "react";
import { Send } from "lucide-react";
import "../../styles/ChatInput.css";

const ChatInput = ({ onSend, disabled = false }) => {
  const [question, setQuestion] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || disabled) return;

    onSend(trimmedQuestion);
    setQuestion("");
  };

  return (
    <form className="chat-input-form" onSubmit={handleSubmit}>
      <textarea
        placeholder="Ask anything about your sources..."
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        rows={1}
        disabled={disabled}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            handleSubmit(event);
          }
        }}
      />

      <button
        type="submit"
        disabled={!question.trim() || disabled}
        aria-label="Send message"
      >
        <Send size={18} />
      </button>
    </form>
  );
};

export default ChatInput;
