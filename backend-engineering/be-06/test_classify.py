import json
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from httpx import Request, Response
from openai import APIConnectionError, AuthenticationError, RateLimitError

import main

EMAIL = {
    "subject": "Your application for Backend Engineer at Acme",
    "raw_text": "Thanks for applying to the Backend Engineer role at Acme.",
    "from_address": "careers@acme.dev",
    "known_from_rules": {"company": "", "job_title": ""},
}


@pytest.fixture
def api(monkeypatch):
    monkeypatch.setenv("LLM_BASE_URL", "https://llmrouter.boyemma.com/v1")
    monkeypatch.setenv("LLM_API_KEY", "test-key")
    monkeypatch.setenv("LLM_MODEL", "auto")
    return TestClient(main.app)


def fake_client(create):
    # Mimics the openai client shape: client.chat.completions.create(...)
    return SimpleNamespace(chat=SimpleNamespace(completions=SimpleNamespace(create=create)))


def fake_reply(content):
    return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=content))], usage=None)


def test_stub_mode_returns_fixed_answer(api, monkeypatch):
    monkeypatch.setenv("LLM_STUB", "1")
    r = api.post("/classify", json=EMAIL)
    assert r.status_code == 200
    assert r.json() == {"status": None, "company": None, "job_title": None, "max_stage": 1}


def test_real_call_returns_validated_answer(api, monkeypatch):
    monkeypatch.setenv("LLM_STUB", "0")
    reply = '{"status": "offer", "company": "Acme", "job_title": "Backend Engineer", "max_stage": 5}'
    monkeypatch.setattr(main, "client", fake_client(lambda **kw: fake_reply(reply)))
    r = api.post("/classify", json=EMAIL)
    assert r.status_code == 200
    assert r.json()["status"] == "offer"


def test_provider_connection_error_returns_503(api, monkeypatch):
    monkeypatch.setenv("LLM_STUB", "0")

    def boom(**kw):
        raise APIConnectionError(request=Request("POST", "https://llmrouter.boyemma.com/v1"))

    monkeypatch.setattr(main, "client", fake_client(boom))
    r = api.post("/classify", json=EMAIL)
    assert r.status_code == 503


def test_repair_recovers_on_second_try(api, monkeypatch):
    monkeypatch.setenv("LLM_STUB", "0")
    replies = iter([
        fake_reply("Sorry, I can't help with that."),
        fake_reply('{"status": "offer", "company": "Acme", "job_title": "Backend Engineer", "max_stage": 5}'),
    ])
    calls = []

    def create(**kw):
        calls.append(kw)
        return next(replies)

    monkeypatch.setattr(main, "client", fake_client(create))
    r = api.post("/classify", json=EMAIL)
    assert r.status_code == 200
    assert r.json()["status"] == "offer"
    assert len(calls) == 2
    assert len(calls[1]["messages"]) == 4


def test_failed_repair_quarantines_and_422(api, monkeypatch, tmp_path):
    monkeypatch.setenv("LLM_STUB", "0")
    monkeypatch.setattr(main, "QUARANTINE", tmp_path / "quarantine.jsonl")
    calls = []

    def create(**kw):
        calls.append(kw)
        return fake_reply("Sorry, I can't help with that.")

    monkeypatch.setattr(main, "client", fake_client(create))
    r = api.post("/classify", json=EMAIL)
    assert r.status_code == 422
    assert "raw" not in r.json()["detail"].lower()
    assert len(calls) == 2  # first call + one repair
    logged = (tmp_path / "quarantine.jsonl").read_text(encoding="utf-8")
    assert '"prompt_version": "job-email-v1"' in logged

    r = api.post("/classify", json=EMAIL)  # second failure: one record per line
    assert r.status_code == 422
    lines = (tmp_path / "quarantine.jsonl").read_text(encoding="utf-8").splitlines()
    assert len(lines) == 2
    assert all(json.loads(line)["prompt_version"] == "job-email-v1" for line in lines)


def status_error(cls, status):
    request = Request("POST", "https://llmrouter.boyemma.com/v1")
    return cls("boom", response=Response(status, request=request, headers={"retry-after": "0"}), body=None)


def test_kill_switch_returns_503_without_model_call(api, monkeypatch):
    monkeypatch.setenv("LLM_STUB", "0")
    monkeypatch.setenv("LLM_ENABLED", "false")

    def create(**kw):
        raise AssertionError("model must not be called")

    monkeypatch.setattr(main, "client", fake_client(create))
    r = api.post("/classify", json=EMAIL)
    assert r.status_code == 503


def test_rate_limit_is_retried_then_succeeds(api, monkeypatch):
    monkeypatch.setenv("LLM_STUB", "0")
    monkeypatch.setattr(main.time, "sleep", lambda s: None)
    outcomes = iter([
        status_error(RateLimitError, 429),
        fake_reply('{"status": "offer", "company": "Acme", "job_title": "Backend Engineer", "max_stage": 5}'),
    ])
    calls = []

    def create(**kw):
        calls.append(kw)
        outcome = next(outcomes)
        if isinstance(outcome, Exception):
            raise outcome
        return outcome

    monkeypatch.setattr(main, "client", fake_client(create))
    r = api.post("/classify", json=EMAIL)
    assert r.status_code == 200
    assert len(calls) == 2


def test_auth_error_is_not_retried(api, monkeypatch):
    monkeypatch.setenv("LLM_STUB", "0")
    calls = []

    def create(**kw):
        calls.append(kw)
        raise status_error(AuthenticationError, 401)

    monkeypatch.setattr(main, "client", fake_client(create))
    r = api.post("/classify", json=EMAIL)
    assert r.status_code == 500
    assert r.json()["detail"] == "LLM provider rejected the API key"
    assert len(calls) == 1


def test_client_follows_spec_timeout_and_no_sdk_retries():
    from src.llm.client import client

    assert client.timeout <= 60  # spec: explicit timeout of 60 s or less
    assert client.max_retries == 0  # retries live in main.call_model
