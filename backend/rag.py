import os
import json
import re
from groq import Groq
from dotenv import load_dotenv

# Force re-read of .env on every request to avoid stale keys
load_dotenv(override=True)

from backend.retriever import get_retriever
from backend.prompt import build_prompt

# API Keys
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

_retriever = None

def query_groq_with_fallback(prompt):
    """
    Attempts to call Groq using multiple model IDs in sequence.
    This handles decommissioned models like llama3-8b-8192.
    """
    if not GROQ_API_KEY or "your_" in GROQ_API_KEY:
        return None, None

    client = Groq(api_key=GROQ_API_KEY)

    # Priority list of models to try
    models_to_try = [
        "llama-3.1-8b-instant",   # Fast, currently online
        "llama-3.3-70b-versatile", # Advanced, slightly more quota
        "llama-3.2-3b-preview",   # Faster, free-tier friendly
        "mixtral-8x7b-32768"      # Reliable fallback
    ]

    for model_name in models_to_try:
        try:
            print(f"🚀 Attempting Groq {model_name}...")
            response = client.chat.completions.create(
                model=model_name,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.4,
                max_tokens=1000
            )
            output = response.choices[0].message.content
            print(f"✅ Success with {model_name}")
            return output, model_name
            
        except Exception as e:
            err_msg = str(e)
            print(f"⚠️ Groq {model_name} failed: {err_msg}")
            
            # If rate limited, we should tell the user
            if "rate_limit_exceeded" in err_msg.lower():
                return f"Error: Rate limit exceeded on Groq. Please wait a moment before sending another prompt.", "RateLimit"
            
            # Otherwise, keep trying the next model
            continue

    return None, None

def ask_rag(question, profile):
    global _retriever

    print(f"\n📥 Question: {question}")

    # ── Initialize Knowledge Base ──────────
    if _retriever is None:
        try:
            _retriever = get_retriever()
            print("✅ Retriever Ready")
        except Exception as e:
            print(f"❌ Retriever Fail: {e}")
            return {"answer": "Error loading knowledge base.", "why": str(e), "citations": [], "questions": "", "assumptions": ""}

    # ── Retrieve Context ───────────────────
    try:
        docs = _retriever.invoke(question)
        print(f"📄 Found {len(docs)} documents")
    except Exception as e:
        print(f"⚠️ Retrieval error: {e}")
        docs = []

    context = "\n\n".join([f"[{doc.metadata.get('source')}]\n{doc.page_content}" for doc in docs]) if docs else "No specific course documents found."
    citations = list(set([doc.metadata.get("source", "unknown") for doc in docs]))

    # ── Build Prompt ──────────────────────
    prompt = build_prompt(context, question, profile)

    # ── Get Answer (with model fallback) ───
    output, model_used = query_groq_with_fallback(prompt)

    if not output:
        return {
            "answer": "I'm sorry, I couldn't reach any available Groq models. Please check your API key at https://console.groq.com/keys",
            "why": "All attempted models returned an error or were decommissioned.",
            "citations": citations,
            "questions": "Is your GROQ_API_KEY valid and active?",
            "assumptions": "N/A"
        }

    # ── Parse Result ──────────────────────
    clean = re.sub(r'```(?:json)?', '', output).strip('`').strip()

    try:
        json_match = re.search(r'\{.*\}', clean, re.DOTALL)
        if json_match:
            parsed = json.loads(json_match.group(0))
            return {
                "answer": parsed.get("answer", clean),
                "why": f"{parsed.get('why', 'Analysis complete.')} (Engine: Groq {model_used})",
                "citations": citations,
                "questions": parsed.get("questions", ""),
                "assumptions": parsed.get("assumptions", "Standard rules applied.")
            }
    except Exception as e:
        print(f"⚠️ JSON parsing failed: {e}")

    # Return plain text if JSON fails
    return {
        "answer": clean,
        "why": f"Direct response from Groq {model_used}.",
        "citations": citations,
        "questions": "",
        "assumptions": "Contextual reasoning from course catalog."
    }