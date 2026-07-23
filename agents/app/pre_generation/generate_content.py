#!/usr/bin/env python3
"""
CLI runner for the MCAT Content Generation Workflow.

Usage:
    cd agents && python -m app.pre_generation.generate_content cp        # C/P section
    cd agents && python -m app.pre_generation.generate_content cars      # CARS section
    cd agents && python -m app.pre_generation.generate_content bb        # B/B section
    cd agents && python -m app.pre_generation.generate_content ps        # P/S section
    cd agents && python -m app.pre_generation.generate_content all       # all 4 sections
"""

import asyncio
import sys
import time

from app.pre_generation.content_workflow import ContentGenerationWorkflow
from dotenv import load_dotenv

load_dotenv()

VALID_SUBJECTS = ["cp", "cars", "bb", "ps"]


async def run_subject(workflow: ContentGenerationWorkflow, subject: str) -> dict:
    print(f"\n🎯 Generating content for: {subject.upper()}")
    start = time.time()

    stats = await workflow.run_generation(subject=subject)

    elapsed = time.time() - start
    minutes = int(elapsed // 60)
    seconds = int(elapsed % 60)

    print(f"\n  ✅ {subject.upper()} done in {minutes}m {seconds}s")
    print(f"     Topics: {stats['topics']}  Subtopics: {stats['subtopics']}  Problems: {stats['problems']}  Passages: {stats.get('passages', 0)}")
    return stats


async def main():
    print("=" * 44)
    print("  Athena - MCAT Content Generation")
    print("  Sections: C/P | CARS | B/B | P/S")
    print("=" * 44)
    print()

    subject = sys.argv[1] if len(sys.argv) > 1 else "cp"
    subjects = VALID_SUBJECTS if subject == "all" else [subject]

    if subject not in VALID_SUBJECTS + ["all"]:
        print(f"❌ Invalid subject: {subject}")
        print(f"   Valid options: {', '.join(VALID_SUBJECTS)}, all")
        sys.exit(1)

    workflow = ContentGenerationWorkflow()
    start = time.time()

    try:
        all_stats = []
        for s in subjects:
            stats = await run_subject(workflow, s)
            all_stats.append(stats)
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

    elapsed = time.time() - start
    minutes = int(elapsed // 60)
    seconds = int(elapsed % 60)

    totals = {k: sum(s[k] for s in all_stats) for k in all_stats[0]}

    print("\n" + "=" * 44)
    print("  MCAT Generation Complete!")
    print("=" * 44)
    print(f"  Topics:     {totals['topics']}")
    print(f"  Subtopics:  {totals['subtopics']}")
    print(f"  Problems:   {totals['problems']}")
    print(f"  Passages:   {totals.get('passages', 0)}")
    print(f"  Time:       {minutes}m {seconds}s")
    print("=" * 44)


if __name__ == "__main__":
    asyncio.run(main())
