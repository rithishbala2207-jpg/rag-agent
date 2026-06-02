import os
from typing import List

from dotenv import load_dotenv
from google import genai
from langchain_core.embeddings import Embeddings

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY not found")

client = genai.Client(api_key=GEMINI_API_KEY)


class GeminiEmbeddings(Embeddings):

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        embeddings = []

        for text in texts:
            response = client.models.embed_content(
                model="gemini-embedding-001",
                contents=text
            )

            embeddings.append(
                response.embeddings[0].values
            )

        return embeddings

    def embed_query(self, text: str) -> List[float]:
        response = client.models.embed_content(
            model="gemini-embedding-001",
            contents=text
        )

        return response.embeddings[0].values