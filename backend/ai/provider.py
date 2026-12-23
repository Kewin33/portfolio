"""Any OpenAI-compatible chat API. Set AI_BASE_URL, AI_API_KEY and AI_MODEL."""

import json
import os
import time
from typing import Any, Iterator

import requests

FIRST_WORD = 40  # seconds. Morpheus needed about 25 when tested; the links are shown long before.
WHOLE_ANSWER = 70
RETRY_PAUSE = 1.5


class ProviderError(RuntimeError):
    pass


def configured() -> bool:
    return all(os.getenv(k, "").strip() for k in ("AI_BASE_URL", "AI_API_KEY", "AI_MODEL"))


def stream(messages: list[dict[str, Any]], max_tokens: int = 500) -> Iterator[str]:
    """Yields the answer in pieces. The service sometimes refuses a request and takes the same one a moment later."""
    begun = False
    try:
        for text in _stream(messages, max_tokens):
            begun = True
            yield text
    except ProviderError as exc:
        if begun or str(exc) in ("too slow", "ReadTimeout", "HTTP 401", "HTTP 403"):
            raise
        time.sleep(RETRY_PAUSE)
        yield from _stream(messages, max_tokens)


def _stream(messages: list[dict[str, Any]], max_tokens: int) -> Iterator[str]:
    started = time.monotonic()
    try:
        with requests.post(
            os.environ["AI_BASE_URL"].rstrip("/") + "/chat/completions",
            headers={"Authorization": f"Bearer {os.environ['AI_API_KEY']}"},
            json={
                "model": os.environ["AI_MODEL"], "messages": messages, "stream": True, "max_tokens": max_tokens,
                "temperature": 0.4, "chat_template_kwargs": {"enable_thinking": False},
            },
            stream=True,
            timeout=(5, FIRST_WORD),
        ) as response:
            if response.status_code != 200:
                raise ProviderError(f"HTTP {response.status_code}")
            for line in response.iter_lines():
                if time.monotonic() - started > WHOLE_ANSWER:
                    raise ProviderError("too slow")
                if not line.startswith(b"data:"):
                    continue
                data = line[5:].strip()
                if data == b"[DONE]":
                    return
                choices = json.loads(data).get("choices") or [{}]
                if text := (choices[0].get("delta") or {}).get("content"):
                    yield text
    except (requests.RequestException, json.JSONDecodeError) as exc:
        raise ProviderError(type(exc).__name__) from exc
