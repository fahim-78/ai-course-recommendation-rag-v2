import os
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

# 📂 Paths
DATA_PATH = "backend/data"
VECTOR_PATH = "backend/vectorstore"


from langchain_core.documents import Document

# 🔥 Load all text files
def load_documents():
    documents = []

    for root, _, files in os.walk(DATA_PATH):
        for file in files:
            if file.endswith(".txt"):
                file_path = os.path.join(root, file)
                print(f"📂 Loading: {file_path}")

                try:
                    with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                        text = f.read().strip()

                        if text:
                            documents.append(
                                Document(
                                    page_content=text,
                                    metadata={"source": file}  # 🔥 IMPORTANT
                                )
                            )
                except Exception as e:
                    print(f"❌ Error reading {file_path}: {e}")

    return documents


def main():
    docs = load_documents()

    print(f"\n📄 Total documents loaded: {len(docs)}")

    # ❌ Stop if no data
    if len(docs) == 0:
        print("❌ No documents found! Check backend/data folder.")
        return

    # 🔥 Split into chunks
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50
    )

    chunks = splitter.split_documents(docs)

    print(f"🧩 Total chunks created: {len(chunks)}")

    # ❌ Stop if no chunks
    if len(chunks) == 0:
        print("❌ No chunks created! Check your data content.")
        return

    # 🔥 Load embeddings model
    print("\n⚡ Loading embedding model...")
    embeddings = HuggingFaceEmbeddings(
        model_name="all-MiniLM-L6-v2"
    )

    # 🔥 Create FAISS index
    print("📦 Creating vector store...")
    db = FAISS.from_documents(chunks, embeddings)

    # 🔥 Save index
    db.save_local(VECTOR_PATH)

    print("\n✅ Index built successfully!")


if __name__ == "__main__":
    main()