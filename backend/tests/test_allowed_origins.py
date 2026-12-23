from app.core.config import Settings


def test_reads_environment_variable(monkeypatch):
    monkeypatch.setenv("ALLOWED_ORIGINS", "https://a.example, https://b.example")
    assert Settings(_env_file=None).allowed_origins == ["https://a.example", "https://b.example"]


def test_reads_env_file(monkeypatch, tmp_path):
    monkeypatch.delenv("ALLOWED_ORIGINS", raising=False)
    env = tmp_path / ".env"
    env.write_text("ALLOWED_ORIGINS=https://a.example\n")
    assert Settings(_env_file=env).allowed_origins == ["https://a.example"]


def test_defaults_to_localhost(monkeypatch):
    monkeypatch.delenv("ALLOWED_ORIGINS", raising=False)
    assert "http://localhost:3000" in Settings(_env_file=None).allowed_origins
