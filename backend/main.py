import os
import shutil
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import rag

app = FastAPI(
    title="Rithish AI Assistant API",
    description="Backend API for the RAG chatbot to query resume and profile information",
    version="1.0.0"
)

# Enable CORS for the React frontend (running on Vite, usually http://localhost:5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local development we allow all. Can restrict in production.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Directory to save uploaded PDFs
UPLOADS_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOADS_DIR, exist_ok=True)

class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str

class AskRequest(BaseModel):
    question: str
    chat_history: Optional[List[ChatMessage]] = []

@app.get("/")
def read_root():
    return {
        "message": "Welcome to the Rithish AI Assistant API!",
        "status": "Running",
        "docs_url": "/docs"
    }

@app.get("/status")
def get_status():
    """
    Returns the vector store status: whether it is loaded and 
    which documents are indexed.
    """
    status = rag.get_vectorstore_status()
    return status

@app.post("/upload-pdf")
def upload_pdf(file: UploadFile = File(...)):
    """
    Uploads a PDF file, saves it to the uploads directory, 
    and processes it using PyPDFLoader and FAISS.
    """
    # Check if the file is a PDF
    if not file.filename.endswith(".pdf"):
        raise HTTPException(
            status_code=400, 
            detail="Invalid file format. Only PDF files are supported."
        )
        
    file_path = os.path.join(UPLOADS_DIR, file.filename)
    
    try:
        # Save the file locally
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Process the PDF for the RAG pipeline
        result = rag.process_pdf(file_path)
        
        if not result.get("success"):
            # If RAG processing failed, remove the saved file and return error
            if os.path.exists(file_path):
                os.remove(file_path)
            raise HTTPException(
                status_code=500, 
                detail=f"Failed to process PDF: {result.get('error')}"
            )
            
        return {
            "filename": file.filename,
            "status": "Successfully uploaded and indexed",
            "chunks_created": result.get("chunks_created"),
            "pages_processed": result.get("pages_processed")
        }
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"An error occurred: {str(e)}")

@app.post("/ask")
def ask(request: AskRequest):
    """
    Handles user questions by retrieving relevant context and querying llama3.
    """
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
        
    # Convert ChatMessage pydantic objects to dictionary format expected by rag.py
    history = [{"role": msg.role, "content": msg.content} for msg in request.chat_history]
    
    # Get answer from RAG pipeline
    result = rag.ask_question(request.question, history)
    return result

@app.post("/clear")
def clear_all():
    """
    Deletes all uploaded documents and resets the vector database.
    """
    result = rag.clear_vectorstore()
    if not result.get("success"):
        raise HTTPException(
            status_code=500, 
            detail=f"Failed to clear data: {result.get('error')}"
        )
    return {"status": "Success", "message": "All database indexes and uploaded files have been cleared."}

if __name__ == "__main__":
    import uvicorn
    # Run the FastAPI app on localhost:8000
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
