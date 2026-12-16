"""
LLM Client - Claude through the Anthropic API.

Every pipeline job (translation, deduplication, analyst voice, the PT and KO
editions, the research brief) goes through this one client. Per-job settings
come from the config.yaml `models` section: `max_tokens`, and optionally
`model` and `effort`.

Auth: the Anthropic SDK's default lookup, so either ANTHROPIC_API_KEY in .env
or an `ant auth login` profile.
"""

import logging
from typing import Optional

import anthropic

logger = logging.getLogger(__name__)

DEFAULT_MODEL = "claude-opus-5-5"
# Opus 5.5 defaults to "medium"; the digests are writing and translation work,
# so ask for more thinking unless a job overrides it.
DEFAULT_EFFORT = "high"
# Requests stream, so a high ceiling costs nothing unless the model uses it.
# Thinking tokens count toward it.
DEFAULT_MAX_TOKENS = 64000
DEFAULT_TIMEOUT = 600

# On a safety decline the API re-runs the request on a fallback model it picks.
FALLBACK_BETA = "server-side-fallback-2026-07-01"

_cached_client: Optional[anthropic.Anthropic] = None


def _get_client() -> anthropic.Anthropic:
    """Return a cached Anthropic client."""
    global _cached_client
    if _cached_client is None:
        _cached_client = anthropic.Anthropic()
    return _cached_client


class LLMClient:
    """Single-turn Claude client: one system prompt, one user prompt, text out."""

    def __init__(
        self,
        model: Optional[str] = None,
        max_tokens: int = DEFAULT_MAX_TOKENS,
        timeout: int = DEFAULT_TIMEOUT,
        effort: Optional[str] = None,
    ):
        self.model = model or DEFAULT_MODEL
        self.max_tokens = max_tokens
        self.timeout = timeout
        self.effort = effort or DEFAULT_EFFORT

    def complete(self, system_prompt: str, user_prompt: str) -> str:
        """Send one request and return the response text."""
        client = _get_client().with_options(timeout=self.timeout)
        with client.beta.messages.stream(
            model=self.model,
            max_tokens=self.max_tokens,
            system=system_prompt,
            messages=[{"role": "user", "content": user_prompt}],
            thinking={"type": "adaptive"},
            output_config={"effort": self.effort},
            betas=[FALLBACK_BETA],
            fallbacks="default",
        ) as stream:
            message = stream.get_final_message()

        if message.stop_reason == "refusal":
            category = message.stop_details.category if message.stop_details else None
            raise RuntimeError(
                f"Claude declined the request (category: {category}); no text returned."
            )

        text = "".join(block.text for block in message.content if block.type == "text")
        if message.stop_reason == "max_tokens":
            logger.warning(
                "Response hit max_tokens=%s and is truncated (%s)",
                self.max_tokens,
                message.id,
            )
        return text


def build_client_from_config(model_config: dict) -> LLMClient:
    """Factory: build an LLMClient from a config.yaml model section."""
    return LLMClient(
        model=model_config.get("model"),
        max_tokens=model_config.get("max_tokens", DEFAULT_MAX_TOKENS),
        effort=model_config.get("effort"),
    )
