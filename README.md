# 🚀 AI-Powered Course Recommendation System (RAG)

## 📌 Overview

This project is an **AI-powered academic assistant** that helps students determine course eligibility, prerequisites, and program requirements using a **Retrieval-Augmented Generation (RAG)** pipeline.

Unlike traditional chatbots, this system retrieves **real academic data** and combines it with AI reasoning to provide **accurate and reliable responses**.

---

## 🎯 Key Features

* ✅ Course eligibility checking
* ✅ Prerequisite validation
* ✅ Program requirement guidance
* ✅ Structured AI responses (Answer, Why, Citations, Assumptions)
* ✅ Uses real dataset (courses, programs, policies)
* ✅ Fast and responsive backend using FastAPI

---

## 🧠 How It Works (RAG Pipeline)

1. User submits a question
2. Relevant documents are retrieved from a **FAISS vector database**
3. Context is passed to the **LLM (Groq API / Gemini)**
4. AI generates a structured response based on retrieved data

---

## 🏗️ Tech Stack

### 💻 Backend

* Python
* FastAPI

### 🧠 AI / ML

* RAG (Retrieval-Augmented Generation)
* FAISS (Vector Database)
* Sentence Transformers (Embeddings)

### 🤖 LLM

* Groq API (LLaMA3) / Gemini API

### 🌐 Frontend

* HTML
* CSS
* JavaScript

---

## 📂 Project Structure

```
backend/
  ├── main.py
  ├── rag.py
  ├── retriever.py
  ├── prompt.py
  ├── data/
  │     ├── courses/
  │     ├── programs/
  │     └── policies/
  └── vectorstore/

scripts/
  └── build_index.py

frontend/
  └── index.html
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```
git clone https://github.com/your-username/AI-RAG-Course-Recommender.git
cd AI-RAG-Course-Recommender
```

---

### 2️⃣ Install dependencies

```
pip install -r requirements.txt
```

---

### 3️⃣ Add environment variables

Create a `.env` file:

```
GROQ_API_KEY=your_api_key_here
```

---

### 4️⃣ Build vector database

```
python scripts/build_index.py
```

---

### 5️⃣ Run backend server

```
uvicorn backend.main:app --reload
```

---

### 6️⃣ Open application

* Backend API: http://127.0.0.1:8000/docs
* Frontend: Open `index.html` in browser

---

## 📊 Sample Output

```
📌 Answer:
You are eligible to take CS370.

📖 Why:
You have completed the prerequisite CS201.

🔗 Citations:
cs370.txt, cs201.txt

⚠️ Assumptions:
Course availability is based on catalog data.
```

---

## 🎥 Demo Video

👉 https://drive.google.com/file/d/1_3TUm7LedFaCm7UeLMjrFq23y1f-s6RF/view?usp=drivesdk

---

## ⚠️ Challenges & Solutions

### Challenges:

* LangChain module changes
* Empty dataset issues
* API limitations (HuggingFace)
* Local LLM memory constraints

### Solutions:

* Migrated to `langchain_community`
* Fixed data loading and encoding
* Switched to Groq API for stability
* Implemented error handling and fallback responses

---

## 🚀 Future Improvements

* Modern UI (SaaS-style dashboard)
* Better prompt engineering
* Authentication system
* Cloud deployment (AWS / Render)
* Support for PDF/CSV datasets

---

## 🎯 What Makes This Project Unique

> This system reduces AI hallucination by grounding responses in real academic data using a RAG pipeline, making it more reliable than traditional chatbot solutions.

---

## 👨‍💻 Author

**Muhammed Fahim**

---

## ⭐ If you like this project

Give it a ⭐ on GitHub!
