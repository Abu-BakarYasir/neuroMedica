from pydantic_settings import BaseSettings
from typing import Optional, List
from pydantic import AliasChoices, Field, computed_field


class Settings(BaseSettings):
    # Groq API
    groq_api_key: str

    # Supabase
    supabase_url: str
    supabase_service_role_key: str

    # Qdrant
    qdrant_url: str = "http://localhost:6333"
    qdrant_api_key: Optional[str] = None
    qdrant_collection: str = "pubmed_articles"

    # Ingestion
    pubmed_email: str = "neuromedica@example.com"
    pubmed_api_key: Optional[str] = None
    # Sentence-transformers–compatible PubMed-tuned model (avoids broken HF redirects for
    # microsoft/BiomedNLP-PubMedBERT-* raw checkpoints). Override via EMBEDDING_MODEL if needed.
    embedding_model: str = "pritamdeka/S-PubMedBert-MS-MARCO"
    chunk_size: int = 512
    chunk_overlap: int = 64

    # Retrieval
    rrf_k: int = 60
    dense_weight: float = 1.0
    sparse_weight: float = 1.0

    # Reranking
    reranker_model: str = "BAAI/bge-reranker-base"

    # Generation (Claude API)
    anthropic_api_key: str = ""
    claude_model: str = "claude-sonnet-4-6"
    claude_max_tokens: int = 2048

    # Knowledge Graph (Neo4j)
    neo4j_uri: str = ""
    neo4j_user: str = "neo4j"
    neo4j_password: str = ""

    # App settings
    app_name: str = "NeuroMedica Chat API"
    app_version: str = "1.0.0"
    debug: bool = False

    # Preload PubMedBERT + reranker + BM25 at startup so the first RAG request
    # doesn't pay ~25s of model-load tax. Disable on Railway free tier where
    # startup must complete inside the platform's health-check window.
    preload_models: bool = True

    # Railway sets this automatically for public services
    railway_public_domain: Optional[str] = None

    # CORS: comma-separated. The alias makes a real ALLOWED_ORIGINS environment
    # variable work, not only one from the .env file.
    allowed_origins_str: str = Field(
        default="http://localhost:3000,http://localhost:3001",
        validation_alias=AliasChoices("ALLOWED_ORIGINS", "allowed_origins_str"),
    )

    @computed_field
    @property
    def allowed_origins(self) -> List[str]:
        """Parse comma-separated origins string into a list."""
        return [origin.strip() for origin in self.allowed_origins_str.split(',') if origin.strip()]
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()

