#!/usr/bin/env python3
"""
Athena CLI — admin/utility commands moved out of the HTTP surface.

Usage:
    python -m cli.main health
    python -m cli.main generate-lesson --question-text "..." --correct-answer "..." --category "..." --explanation "..."
    python -m cli.main seed-practice-problems --topic "..." --subtopic "..." [--subject math] [--count 60] [--subtopic-id ...] [--start-order-index 0]
    python -m cli.main generate-content
"""

import argparse
import asyncio
import sys
import time

from dotenv import load_dotenv

load_dotenv()


async def cmd_health(args):
    print('{"status": "ok", "service": "athena-agents"}')


async def cmd_generate_lesson(args):
    from app.pre_generation.lesson_generator import generate_lesson

    print("╔══════════════════════════════════════════╗")
    print("║  Athena — Lesson Generator               ║")
    print("╚══════════════════════════════════════════╝")
    print(f"  Category: {args.category}")
    print(f"  Question: {args.question_text[:60]}...")
    print()

    start = time.time()
    try:
        content = await generate_lesson(
            question_text=args.question_text,
            correct_answer=args.correct_answer,
            category=args.category,
            explanation=args.explanation,
        )
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

    elapsed = time.time() - start
    print(f"✅ Generated in {elapsed:.1f}s\n")
    print(content)


async def cmd_seed_practice_problems(args):
    from app.pre_generation.practice_problem_seeder import generate_practice_problems

    count = max(50, min(100, args.count))

    print("╔══════════════════════════════════════════╗")
    print("║  Athena — Practice Problem Seeder        ║")
    print("╚══════════════════════════════════════════╝")
    print(f"  Topic:    {args.topic}")
    print(f"  Subtopic: {args.subtopic}")
    print(f"  Subject:  {args.subject}")
    print(f"  Count:    {count}")
    if args.subtopic_id:
        print(f"  ID:       {args.subtopic_id}")
    print()

    start = time.time()
    try:
        problems = await generate_practice_problems(
            topic=args.topic,
            subtopic=args.subtopic,
            subject=args.subject,
            count=count,
            subtopic_id=args.subtopic_id,
            start_order_index=args.start_order_index,
        )
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

    elapsed = time.time() - start
    minutes = int(elapsed // 60)
    seconds = int(elapsed % 60)
    print(f"\n✅ Seeded {len(problems)} problems in {minutes}m {seconds}s")



async def cmd_generate_content(args):
    from app.pre_generation.content_workflow import ContentGenerationWorkflow, SUBJECT_CONFIGS

    print("╔══════════════════════════════════════════╗")
    print("║  Athena — Content Generation Workflow    ║")
    print("╚══════════════════════════════════════════╝\n")

    start = time.time()
    try:
        workflow = ContentGenerationWorkflow()
        # Run every real MCAT subject explicitly — the method's own
        # `subject="math"` default doesn't exist in SUBJECT_CONFIGS and would
        # crash with a KeyError, which is what happened calling it bare.
        stats = {}
        for subject in SUBJECT_CONFIGS:
            print(f"\n▶ Subject: {subject}")
            stats[subject] = await workflow.run_generation(subject=subject)
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

    elapsed = time.time() - start
    minutes = int(elapsed // 60)
    seconds = int(elapsed % 60)
    print(f"\n✅ Complete in {minutes}m {seconds}s")
    print(f"   Stats: {stats}")


def main():
    parser = argparse.ArgumentParser(prog="athena-cli", description="Athena admin utilities")
    subparsers = parser.add_subparsers(dest="command", required=True)

    # health
    subparsers.add_parser("health", help="Check service status")

    # generate-lesson
    p_lesson = subparsers.add_parser("generate-lesson", help="Generate a lesson for a quiz question")
    p_lesson.add_argument("--question-text", required=True)
    p_lesson.add_argument("--correct-answer", required=True)
    p_lesson.add_argument("--category", required=True)
    p_lesson.add_argument("--explanation", required=True)

    # seed-practice-problems
    p_seed = subparsers.add_parser("seed-practice-problems", help="Seed practice problems into the DB")
    p_seed.add_argument("--topic", required=True)
    p_seed.add_argument("--subtopic", required=True)
    p_seed.add_argument("--subject", default="math", choices=["math", "reading-writing"])
    p_seed.add_argument("--count", type=int, default=60)
    p_seed.add_argument("--subtopic-id", default=None)
    p_seed.add_argument("--start-order-index", type=int, default=0)

    # generate-content
    subparsers.add_parser("generate-content", help="Run the full MCAT content generation workflow")

    args = parser.parse_args()

    dispatch = {
        "health": cmd_health,
        "generate-lesson": cmd_generate_lesson,
        "seed-practice-problems": cmd_seed_practice_problems,
        "generate-content": cmd_generate_content,
    }

    asyncio.run(dispatch[args.command](args))


if __name__ == "__main__":
    main()