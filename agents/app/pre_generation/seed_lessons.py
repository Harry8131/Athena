#!/usr/bin/env python3
"""
Generate and save lessons for all onboarding problems.

Each onboarding problem gets one lesson saved to the `lessons` table.
If a lesson already exists for a problem it is skipped (idempotent).

Usage:
    cd agents
    python app/pre_generation/seed_lessons.py
    python app/pre_generation/seed_lessons.py --force    # regenerate even if lesson exists
"""

import argparse
import asyncio
import json
import sys
import time

from dotenv import load_dotenv

load_dotenv()

from app.utils.db import client
from app.pre_generation.lesson_generator import generate_lesson


# -- DB helpers ----------------------------------------------------------------

def get_onboarding_problems() -> list[dict]:
    resp = (
        client()
        .table("problems")
        .select("id, question_text, options, correct_option, explanation, category, concept_tags")
        .eq("source", "onboarding")
        .execute()
    )
    return resp.data or []


def get_existing_lesson_problem_ids() -> set[str]:
    resp = client().table("lessons").select("problem_id").execute()
    return {row["problem_id"] for row in (resp.data or [])}


def save_lesson(problem_id: str, title: str, content: dict, duration_minutes: int = 5) -> dict:
    resp = (
        client()
        .table("lessons")
        .upsert(
            {
                "problem_id": problem_id,
                "title": title,
                "content": content,
                "estimated_duration_minutes": duration_minutes,
            },
            on_conflict="problem_id",
        )
        .execute()
    )
    return resp.data[0]


# -- Helpers -------------------------------------------------------------------

def get_correct_answer(options: list, correct_option: int) -> str:
    try:
        return options[correct_option]
    except (IndexError, TypeError):
        return str(options[0]) if options else "Unknown"


def get_category(problem: dict) -> str:
    if problem.get("category"):
        return problem["category"]
    tags = problem.get("concept_tags") or []
    if isinstance(tags, list) and tags:
        return tags[0]
    return "MCAT Concept"


MCAT_SECTION_NAMES = {
    "cp": "Chemical & Physical Foundations",
    "cars": "Critical Analysis & Reasoning",
    "bb": "Biological & Biochemical Foundations",
    "ps": "Psychological, Social & Biological Foundations",
}

def make_title(category: str) -> str:
    label = MCAT_SECTION_NAMES.get(category.lower(), category)
    return f"Understanding: {label}"


def parse_lesson_json(raw: str) -> dict | None:
    """Extract JSON from the agent response, tolerating markdown code blocks."""
    raw = raw.strip()
    if raw.startswith("```"):
        lines = raw.splitlines()
        raw = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return None


# -- Core ----------------------------------------------------------------------

async def seed_one(problem: dict) -> bool:
    """Generate and save a lesson for one problem. Returns True on success."""
    options = problem.get("options") or []
    correct_answer = get_correct_answer(options, problem["correct_option"])
    category = get_category(problem)

    raw = await generate_lesson(
        question_text=problem["question_text"],
        correct_answer=correct_answer,
        category=category,
        explanation=problem.get("explanation") or "",
    )

    content = parse_lesson_json(raw)
    if content is None:
        print(f"  [FAIL] JSON parse failed for problem {problem['id'][:8]}...")
        print(f"     Raw output: {raw[:200]}")
        return False

    # Use AI-generated specific title if present, else fallback to section name
    title = content.pop("title", None) or make_title(category)
    save_lesson(problem["id"], title, content)
    return True


async def main():
    parser = argparse.ArgumentParser(description="Seed lessons for onboarding problems")
    parser.add_argument("--force", action="store_true", help="Regenerate even if lesson exists")
    parser.add_argument("--concurrency", type=int, default=3, help="Parallel lesson generations (default: 3)")
    args = parser.parse_args()

    print("=" * 44)
    print("  Athena -- Seed Onboarding Lessons")
    print("=" * 44)

    problems = get_onboarding_problems()
    if not problems:
        print("  [WARN] No onboarding problems found in DB.")
        sys.exit(0)

    existing = get_existing_lesson_problem_ids()
    print(f"  Total onboarding problems : {len(problems)}")
    print(f"  Lessons already generated : {len(existing)}")

    to_generate = [p for p in problems if args.force or p["id"] not in existing]
    print(f"  To generate               : {len(to_generate)}")
    print(f"  Concurrency               : {args.concurrency}")
    print()

    if not to_generate:
        print("  Nothing to do. Use --force to regenerate existing lessons.")
        sys.exit(0)

    sem = asyncio.Semaphore(args.concurrency)
    stats = {"ok": 0, "failed": 0}

    async def run_one(p: dict):
        async with sem:
            cat = get_category(p)
            print(f"  >> [{p['id'][:8]}...] {cat}", flush=True)
            t0 = time.time()
            ok = await seed_one(p)
            elapsed = round(time.time() - t0, 1)
            if ok:
                stats["ok"] += 1
                print(f"  OK [{p['id'][:8]}...] done in {elapsed}s", flush=True)
            else:
                stats["failed"] += 1

    tasks = [asyncio.create_task(run_one(p)) for p in to_generate]
    await asyncio.gather(*tasks)

    print()
    print("=" * 44)
    print("  Done!")
    print("=" * 44)
    print(f"  Generated : {stats['ok']}")
    print(f"  Failed    : {stats['failed']}")
    print("=" * 44)

    if stats["failed"] > 0:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())