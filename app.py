from backend.src.data_loader import load_all_documents
from backend.src.embedding import EmbeddingPipeline
from backend.src.vectorstore2 import VectorStore
## Example usage

if __name__ == "__main__":
 

   embedding_pipeline = EmbeddingPipeline()

   vector_store = VectorStore()

   documents = load_all_documents("../data")

   chunks = embedding_pipeline.chunk_documents(documents)

   embeddings = embedding_pipeline.embed_chunks(chunks)

   vector_store.add_documents(chunks, embeddings)
  