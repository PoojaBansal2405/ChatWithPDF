
from typing import List, Dict, Any
import os

from dotenv import load_dotenv
from langchain_groq import ChatGroq

from src.retriever import RAGRetriever


load_dotenv()

# Initialize Groq LLM
api_key = os.getenv("groq_api_key")

llm = ChatGroq(
    groq_api_key=api_key,
    model_name="openai/gpt-oss-120b",
    temperature=0.1,
    max_tokens=1024
)


class AdvancedRAGPipeline:

    def __init__(self, retriever: RAGRetriever, llm):
        self.retriever = retriever
        self.llm = llm

    def query(
        self,
        question: str,
        notebook_id: str,
        chat_history: List[Dict[str, str]] = None,
        top_k: int = 5,
        min_score: float = 0.2,
        stream: bool = False,
        summarize: bool = False
    ) -> Dict[str, Any]:

        # Step 1: Prepare conversation history
        chat_history = chat_history or []
        recent_history = chat_history[-10:]

        history_text = "\n".join(
            [
                f"{message['role']}: {message['content']}"
                for message in recent_history
            ]
        )

        # Step 2: Rewrite follow-up questions
        if history_text:

            rewrite_prompt = f"""
            Given the conversation history and the latest question,
            rewrite the latest question as a standalone question.

            Preserve the original meaning.
            Do not answer the question.
            If it is already standalone, return it unchanged.

            Conversation history:
            {history_text}

            Latest question:
            {question}

            Standalone question:
            """

            rewrite_response = self.llm.invoke(rewrite_prompt)
            search_query = rewrite_response.content.strip()

        else:
            search_query = question

        # Step 3: Retrieve relevant document chunks
        results = self.retriever.retrieve(
            query=search_query,
            notebook_id=notebook_id,
            top_k=top_k,
            score_threshold=min_score
        )

        # Step 4: Handle empty retrieval
        if not results:
            return {
                "question": question,
                "answer": "No relevant context found in your uploaded sources.",
                "sources": [],
                "summary": None
            }

        # Step 5: Prepare PDF context
        context = "\n\n".join(
            [doc["content"] for doc in results]
        )

        # Step 6: Prepare source information
        sources = [
            {
                "document_id": doc["metadata"].get("document_id"),
                "source": os.path.basename(doc["metadata"].get(
                    "source_file",
                    doc["metadata"].get("source", "unknown")
                )),
                "page": doc["metadata"].get("page", "unknown"),
                "score": doc["similarity_score"],
                "preview": doc["content"][:120] + "..."
            }
            for doc in results
        ]

        # Step 7: Generate answer using document context
        prompt = f"""
        You are an AI assistant answering questions based on uploaded documents.

        Use the provided document context to answer the latest question.
        Use conversation history to understand references and follow-up questions.

        Do not treat previous assistant answers as verified document evidence.
        If the answer is not supported by the document context, say so.

        Conversation history:
        {history_text if history_text else "No previous conversation."}

        Document context:
        {context}

        Latest question:
        {question}

        Answer:
        """

        response = self.llm.invoke(prompt)
        answer = response.content

     

        # Step 9: Optional summarization
        summary = None

        if summarize and answer:
            summary_prompt = (
                f"Summarize the following answer in 2 sentences:\n{answer}"
            )

            summary_response = self.llm.invoke(summary_prompt)
            summary = summary_response.content

        # Step 10: Return result
        return {
            "question": question,
            "answer": answer,
            "sources": sources,
            "summary": summary
        }

