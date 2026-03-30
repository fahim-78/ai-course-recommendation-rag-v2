import os
from ingestion.chunker import chunk_text

def load_all_documents(base_path="backend/data"):
    all_chunks = []

    for root, dirs, files in os.walk(base_path):
        for file in files:
            if file.endswith(".txt"):
                path = os.path.join(root, file)

                with open(path, "r", encoding="utf-8") as f:
                    text = f.read()

                chunks = chunk_text(text)

                for chunk in chunks:
                    all_chunks.append({
                        "text": chunk,
                        "source": file
                    })

    return all_chunks