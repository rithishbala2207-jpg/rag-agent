import os
from typing import List, Dict

from dotenv import load_dotenv
from google import genai

from langchain_core.embeddings import Embeddings
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_core.prompts import PromptTemplate

# =========================
# CONFIG
# =========================

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), "api.env"))

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY not found in .env")

client = genai.Client(api_key=GEMINI_API_KEY)

VECTOR_DB_PATH = "vectorstore"

# =========================
# GEMINI EMBEDDINGS
# =========================

class GeminiEmbeddings(Embeddings):

    def embed_documents(self, texts: List[str]) -> List[List[float]]:

        embeddings = []

        for text in texts:

            response = client.models.embed_content(
                model="gemini-embedding-001",
                contents=text
            )

            embeddings.append(response.embeddings[0].values)

        return embeddings

    def embed_query(self, text: str) -> List[float]:

        response = client.models.embed_content(
            model="gemini-embedding-001",
            contents=text
        )

        return response.embeddings[0].values


def get_embeddings():
    return GeminiEmbeddings()

# =========================
# GEMINI CHAT MODEL
# =========================

class GeminiChat:

    def invoke(self, prompt):

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        return type(
            "Response",
            (),
            {
                "content": response.text
            }
        )


def get_llm():
    return GeminiChat()

# =========================
# VECTOR STORE STATUS
# =========================

def get_vectorstore_status():

    status = {
        "exists": False,
        "documents": []
    }

    index_file = os.path.join(
        VECTOR_DB_PATH,
        "index.faiss"
    )

    if os.path.exists(index_file):

        status["exists"] = True

        try:

            db = FAISS.load_local(
                VECTOR_DB_PATH,
                get_embeddings(),
                allow_dangerous_deserialization=True
            )

            docs = set()

            for _, doc in db.docstore._dict.items():

                source = doc.metadata.get(
                    "source",
                    ""
                )

                if source:
                    docs.add(
                        os.path.basename(source)
                    )

            status["documents"] = list(docs)

        except Exception as e:
            print("Status Error:", e)

    return status

# =========================
# PDF PROCESSING
# =========================

def process_pdf(file_path):

    if not os.path.exists(file_path):

        return {
            "success": False,
            "error": "File not found"
        }

    try:

        loader = PyPDFLoader(file_path)

        documents = loader.load()

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )

        chunks = splitter.split_documents(documents)

        embeddings = get_embeddings()

        os.makedirs(
            VECTOR_DB_PATH,
            exist_ok=True
        )

        index_file = os.path.join(
            VECTOR_DB_PATH,
            "index.faiss"
        )

        if os.path.exists(index_file):

            db = FAISS.load_local(
                VECTOR_DB_PATH,
                embeddings,
                allow_dangerous_deserialization=True
            )

            db.add_documents(chunks)

        else:

            db = FAISS.from_documents(
                chunks,
                embeddings
            )

        db.save_local(VECTOR_DB_PATH)

        return {
            "success": True,
            "pages_processed": len(documents),
            "chunks_created": len(chunks)
        }

    except Exception as e:

        return {
            "success": False,
            "error": str(e)
        }

# =========================
# CLEAR VECTOR STORE
# =========================

def clear_vectorstore():

    try:

        if os.path.exists(VECTOR_DB_PATH):

            for file in os.listdir(VECTOR_DB_PATH):

                os.remove(
                    os.path.join(
                        VECTOR_DB_PATH,
                        file
                    )
                )

        return {
            "success": True
        }

    except Exception as e:

        return {
            "success": False,
            "error": str(e)
        }

# =========================
# ASK QUESTION
# =========================

def ask_question(
    question: str,
    chat_history: List[Dict[str, str]] = None
):

    if chat_history is None:
        chat_history = []

    sources = []

    try:

        db = FAISS.load_local(
            VECTOR_DB_PATH,
            get_embeddings(),
            allow_dangerous_deserialization=True
        )

        docs = db.similarity_search(
            question,
            k=4
        )

        context_parts = []

        for doc in docs:

            source = os.path.basename(
                doc.metadata.get(
                    "source",
                    "Unknown"
                )
            )

            page = doc.metadata.get(
                "page",
                0
            ) + 1

            context_parts.append(
                f"""
Source: {source}
Page: {page}

{doc.page_content}
"""
            )

            sources.append({
                "source": source,
                "page": page
            })

        context = "\n\n".join(context_parts)

    except Exception as e:

        print("Search Error:", e)

        context = "No documents found."

    history_text = ""

    for msg in chat_history:

        role = (
            "User"
            if msg["role"] == "user"
            else "Assistant"
        )

        history_text += (
            f"{role}: {msg['content']}\n"
        )
        
template = """
You are Rithish AI Assistant.

Your job is to answer the user's question using the retrieved context first.

Instructions:
1. Always use the provided context as the primary source.
2. If the context contains the answer, answer based on it.
3. If the context is incomplete, provide additional relevant information from your general knowledge.
4. Clearly separate information from the uploaded documents and additional information.
5. Do not make up facts. If you are uncertain, say so.
6. If the answer is completely absent from the context, reply:
   "This information is not available in the uploaded documents."
   Then provide a section titled "Additional Information" using your general knowledge, if applicable.

Context:
{context}

Chat History:
{chat_history}

Question:
{question}

Answer format:

**From Uploaded Documents:**
<answer based on the retrieved context>

**Additional Information:**
<extra relevant information from general knowledge, if available>
"""

    prompt = PromptTemplate(
        template=template,
        input_variables=[
            "context",
            "chat_history",
            "question"
        ]
    )

    final_prompt = prompt.format(
        context=context,
        chat_history=history_text,
        question=question
    )

    llm = get_llm()

    response = llm.invoke(
        final_prompt
    )

    return {
        "answer": response.content,
        "sources": sources
    }
