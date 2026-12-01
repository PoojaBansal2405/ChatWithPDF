import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const cleanMarkdown = (text = "") => {
  return text
    .replace(/\r\n/g, "\n")
    // Strip invisible characters (&nbsp;, \u00A0, zero-width spaces, BOM)
    .replace(/(?:&nbsp;|[\u00A0\u200B-\u200D\uFEFF])/g, " ")
    // Collapse multiple blank lines into one
    .replace(/\n[ \t]*\n+/g, "\n\n")
    .trim();
};

const MarkdownRenderer = ({ content }) => {
  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => {
            const isEmpty =
              !children ||
              (typeof children === "string" && children.trim() === "") ||
              (Array.isArray(children) &&
                children.every(
                  (child) => typeof child === "string" && child.trim() === ""
                ));

            if (isEmpty) return null;
            return <p>{children}</p>;
          },
        }}
      >
        {cleanMarkdown(content)}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;