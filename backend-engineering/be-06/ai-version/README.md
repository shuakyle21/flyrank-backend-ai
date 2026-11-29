# AI rematch — `ai-version/`

This is the AI-generated version of the `POST /classify` endpoint, kept in quarantine next to the hand-built one. The hand-built submission in `..` is untouched. Same contract, same eval set, different implementation.

## Run it

Defaults point at a self-hosted OpenAI-compatible server (Ollama), so no account or key is needed:

```
ollama pull gemma3:1b                 # install Ollama first: https://ollama.com
cp .env.example .env                  # optional; defaults already match Ollama
../.venv/bin/python -m uvicorn main:app --port 8001
```

In a second terminal, run the assignment's own eval set (read from `../evals/cases.json`):

```
../.venv/bin/python evals/run.py       # EVAL_URL overrides the default port 8001
```

`LLM_STUB=1` returns a fixed, schema-valid `applied` object with zero model calls. `LLM_ENABLED=false` is the kill switch (503). Config is read from `.env` or the environment; `LLM_PROMPT_VERSION` selects the file in `prompts/`.

## What it does differently

- **Validation:** Pydantic forbids extra fields, caps lengths, checks `from_address` syntax, strips control characters and bidi overrides, and maps bad input to a 400 naming the field.
- **Injection handling:** the email is JSON-encoded as data in the *user* message, never concatenated into the system prompt; the system prompt says to ignore commands inside it; a repair retry repeats that warning.
- **Output trust:** strip fences/prose → parse JSON → validate against the closed schema → one repair with the exact validation error → 422 plus `logs/quarantine.jsonl`, never raw model text.
- **Reliability:** explicit 30 s timeout (max 60 s enforced by config), SDK retries off, own exponential backoff with jitter on timeouts/429/5xx, `Retry-After` honoured in seconds or HTTP-date, 401/403 never retried, structured cost log with an `attempts` field.
- **Failure mapping:** 400 bad input, 422 unreparable output, 504 timeout, 502 provider/auth errors, 503 kill switch or connection failure.

## Checkpoints

| Check | Result |
|---|---|
| `../.venv/bin/python -m pytest test_classify.py -q` | 13 passed (mocked client, no model calls) |
| `../.venv/bin/ruff check .` | clean |
| `LLM_STUB=1` eval, 2026-11-29 | 1/8 exact, `status` 2/8 — expected for a fixed stub |
| Live eval, 2026-11-29, prompt `job-email-ai-v2` | **8/8 exact, `status` 8/8 (100%)** |

The live run used the configured router via environment override because Ollama is not installed on this machine — the self-hosted path is tested by mocks and stub mode, not by a local model. Cost log sample from that run:

```json
{"prompt_version": "job-email-ai-v2", "model": "auto", "input_tokens": 708, "output_tokens": 25, "duration_ms": 78011, "repaired": false, "attempts": 3}
```

`attempts: 3` shows the retry policy doing its job under rate limiting.

## Prompt rematch

`prompts/job-email-ai-v1.md` → `prompts/job-email-ai-v2.md`. One sentence on what changed: v2 added an explicit high-water-mark rule for rejections ("shortlisted" is stage 2; stage 4 needs an interview that actually happened) after the hand-built version produced both 2 and 4 for the same ambiguous injection case.

## AI vs me

**What did the AI do better — and do I understand that code?**

It made the implicit rules explicit: control-character and bidi stripping, HTTP-date `Retry-After` parsing, an `attempts` field in the cost log, and a stub that returns a useful `applied` example rather than all nulls. I can explain each line: `_clean()` removes invisible characters that could hide instructions; `retry_wait()` prefers the server's header over local backoff; `attempts` counts real HTTP calls, not logical requests. The 13 mocked tests cover those branches, so yes — I understand it.

**What did it get wrong or silently ignore from my prompt?**

It mapped provider auth failures to 502 while the original used 500, and it chose `gemma3:1b` as the default model without being asked. It also left the quarantine file containing the full raw email — fine for a learning repo, but a real deployment would need redaction or access controls. It did *not* fall into the three classic traps: the SDK timeout is 30 s (not the ten-minute default), raw model text is never returned, and 401 is never retried.

**What did my prompt forget to specify — and what did the AI decide for me without asking?**

I never said what the stub should return, which status code auth errors should use, whether `Retry-After` could be an HTTP date, or that bidi overrides matter. The AI decided: a fixed `applied` stub, 502 for auth, date parsing, character stripping, and a 30 s ceiling in config. Those are sensible defaults, but they were choices, not requirements — which is exactly why the written spec has to name them.

## Limits

- Prompt files are cached after first load; edit → restart.
- `logs/quarantine.jsonl` stores raw input and raw model output — treat it as sensitive data.
- A local 1 B model will likely score below the router model; re-run the eval after switching providers and record the new number.
