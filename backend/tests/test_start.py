import pytest

import main


def test_render_refuses_to_start_without_its_settings(monkeypatch):
    monkeypatch.setenv("RENDER", "true")
    monkeypatch.setenv("TURSO_DATABASE_URL", "")
    monkeypatch.setenv("FIREBASE_PROJECT_ID", "x")
    monkeypatch.setenv("ADMIN_EMAILS", "a@example.com")
    monkeypatch.setenv("TURSO_AUTH_TOKEN", "x")
    with pytest.raises(RuntimeError, match="TURSO_DATABASE_URL"):
        main.check_settings()


def test_starts_elsewhere_without_them(monkeypatch):
    monkeypatch.delenv("RENDER", raising=False)
    main.check_settings()
