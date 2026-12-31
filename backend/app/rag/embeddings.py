from functools import lru_cache

from google import genai
from google.genai import types

from app.core.config import settings


@lru_cache(maxsize=1)
def get_embedding_client() -> genai.Client:
    if not settings.GEMINI_API_KEY:
        raise RuntimeError("Gemini API key is not configured")

    return genai.Client(api_key=settings.GEMINI_API_KEY)


def generate_embedding(text: str) -> list[float]:
    if not text.strip():
        raise ValueError("Embedding input cannot be empty")

    response = get_embedding_client().models.embed_content(
        model=settings.GEMINI_EMBEDDING_MODEL,
        contents=text,
        config=types.EmbedContentConfig(
            output_dimensionality=settings.GEMINI_EMBEDDING_DIMENSIONS,
        ),
    )

    if not response.embeddings:
        raise RuntimeError("No embedding returned")

    values = response.embeddings[0].values

    if values is None or len(values) != settings.GEMINI_EMBEDDING_DIMENSIONS:
        raise RuntimeError("Invalid embedding dimensions")

    return values
