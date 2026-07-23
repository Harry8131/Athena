"""
Supabase persistence layer for content generation workflow.
"""

import os
from supabase import create_client, Client


def get_client() -> Client:
    url = os.environ["SUPABASE_URL"]
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    return create_client(url, key)


_client: Client | None = None


def client() -> Client:
    global _client
    if _client is None:
        _client = get_client()
    return _client


# ── Queries (for idempotency) ──


def get_topic_by_slug(slug: str) -> dict | None:
    resp = client().table("topics").select("*").eq("slug", slug).execute()
    return resp.data[0] if resp.data else None


def get_subtopic(topic_id: str, slug: str) -> dict | None:
    resp = (
        client()
        .table("subtopics")
        .select("*")
        .eq("topic_id", topic_id)
        .eq("slug", slug)
        .execute()
    )
    return resp.data[0] if resp.data else None


def get_practice_problem_count(topic_slug: str, subtopic_slug: str) -> int:
    resp = (
        client()
        .table("problems")
        .select("id", count="exact")
        .eq("source", "practice")
        .eq("topic_slug", topic_slug)
        .eq("subtopic_slug", subtopic_slug)
        .execute()
    )
    return resp.count or 0


def get_problem_count(subtopic_id: str) -> int:
    resp = (
        client()
        .table("problems")
        .select("id", count="exact")
        .eq("source", "mcat")
        .eq("subtopic_id", subtopic_id)
        .execute()
    )
    return resp.count or 0


def get_passage_count(subtopic_id: str) -> int:
    resp = (
        client()
        .table("passages")
        .select("id", count="exact")
        .eq("subtopic_id", subtopic_id)
        .execute()
    )
    return resp.count or 0


# ── Writes ──


def save_topic(topic_data: dict) -> dict:
    """Upsert a topic row. Returns the saved row."""
    resp = (
        client()
        .table("topics")
        .upsert(topic_data, on_conflict="slug")
        .execute()
    )
    return resp.data[0]


def save_subtopic(subtopic_data: dict) -> dict:
    """Upsert a subtopic row. Returns the saved row."""
    resp = (
        client()
        .table("subtopics")
        .upsert(subtopic_data, on_conflict="topic_id,slug")
        .execute()
    )
    return resp.data[0]


def save_problems(problems_list: list[dict]) -> list[dict]:
    """Insert MCAT problems, skipping any that already exist by order_index."""
    if not problems_list:
        return []
    for p in problems_list:
        p.setdefault("source", "mcat")

    subtopic_id = problems_list[0].get("subtopic_id")
    if subtopic_id:
        existing = (
            client()
            .table("problems")
            .select("order_index")
            .eq("source", "mcat")
            .eq("subtopic_id", subtopic_id)
            .execute()
        )
        existing_indexes = {r["order_index"] for r in (existing.data or [])}
        problems_list = [p for p in problems_list if p.get("order_index") not in existing_indexes]

    if not problems_list:
        return []

    resp = client().table("problems").insert(problems_list).execute()
    return resp.data


def save_passage(passage_data: dict) -> dict:
    """Insert a passage row. Returns the saved row."""
    resp = client().table("passages").insert(passage_data).execute()
    return resp.data[0]


def save_passage_problems(problems_list: list[dict], passage_id: str) -> list[dict]:
    """Insert passage-linked problems. Returns saved rows."""
    if not problems_list:
        return []
    for p in problems_list:
        p["source"] = "mcat"
        p["passage_id"] = passage_id
    resp = client().table("problems").insert(problems_list).execute()
    return resp.data


def save_practice_problems(problems: list[dict]) -> None:
    """Insert practice problems into the problems table."""
    if not problems:
        return
    rows = [
        {
            "source": "practice",
            "subtopic_id": p.get("subtopic_id"),
            "topic_slug": p["topic_slug"],
            "subtopic_slug": p["subtopic_slug"],
            "order_index": p["order_index"],
            "difficulty": p["difficulty"],
            "question_text": p["question_text"],
            "options": p["options"],
            "correct_option": p["correct_option"],
            "explanation": p["explanation"],
            "solution_steps": p.get("solution_steps", []),
            "concept_tags": p.get("concept_tags", []),
            "common_errors": p.get("common_errors", []),
            "time_recommendation_seconds": p.get("time_recommendation_seconds", 90),
            "sat_frequency": p.get("sat_frequency"),
            "hint": p.get("hint", ""),
            "detailed_hint": p.get("detailed_hint", ""),
        }
        for p in problems
    ]
    client().table("problems").insert(rows).execute()