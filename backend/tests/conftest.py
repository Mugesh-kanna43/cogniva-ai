from pathlib import Path

import pytest

from app.core.config import get_settings
from app.core.rate_limit import reset_rate_limits
from app.database.session import Base, get_engine


@pytest.fixture(autouse=True)
def isolated_db_and_storage(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """Provide an isolated database and storage folder per test."""
    db_path = (tmp_path / "test_cogniva.db").as_posix()
    storage_path = tmp_path / "storage"

    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{db_path}")
    monkeypatch.setenv("STORAGE_DIR", str(storage_path))
    get_settings.cache_clear()
    get_engine.cache_clear()
    reset_rate_limits()

    engine = get_engine()
    import app.models  # noqa: F401

    Base.metadata.create_all(bind=engine)
    yield

    engine.dispose()
    get_engine.cache_clear()
    get_settings.cache_clear()
