"""
Content Generation Workflow — orchestrates multi-step MCAT content generation
using Agno Workflow and persists to Supabase.

Idempotent: skips topics/subtopics/problems that already exist in the DB.
"""

import asyncio
from agno.workflow import Workflow

from app.utils.db import (
    save_topic,
    save_subtopic,
    save_problems,
    save_passage,
    save_passage_problems,
    get_topic_by_slug,
    get_subtopic,
    get_problem_count,
    get_passage_count,
)
from app.pre_generation.topic_generator import generate_topic
from app.pre_generation.subtopic_generator import generate_subtopic
from app.pre_generation.problem_generator import generate_problems_batch, BATCH_SIZE
from app.pre_generation.passage_generator import generate_passage_with_questions
from app.pre_generation.constants import get_problems_per_subtopic

CP_CONTENT_MAP = {
    "General Chemistry": {
        "order": 1,
        "icon": "⚗️",
        "color": "blue",
        "subtopics": [
            "Stoichiometry and molecular weight",
            "Acid-base equilibria and buffers",
            "Electrochemistry and redox reactions",
            "Thermochemistry and thermodynamics",
            "Gases and kinetic molecular theory",
        ],
    },
    "Organic Chemistry": {
        "order": 2,
        "icon": "🧪",
        "color": "purple",
        "subtopics": [
            "Nucleophilic substitution and elimination reactions",
            "Carbonyl chemistry (aldehydes, ketones, carboxylic acids)",
            "Stereochemistry and chirality",
            "Spectroscopic methods (NMR, IR, MS)",
            "Separations and purifications",
        ],
    },
    "Physics": {
        "order": 3,
        "icon": "⚡",
        "color": "green",
        "subtopics": [
            "Translational motion and forces",
            "Work, energy, and thermodynamics",
            "Fluid statics and dynamics",
            "Electrostatics and electromagnetism",
            "Waves, sound, and light optics",
        ],
    },
}

CARS_CONTENT_MAP = {
    "Humanities": {
        "order": 1,
        "icon": "📚",
        "color": "amber",
        "subtopics": [
            "Philosophical analysis and argumentation",
            "Ethical reasoning and moral frameworks",
            "Literary analysis and interpretation",
            "Historical and cultural contexts",
        ],
    },
    "Social Sciences": {
        "order": 2,
        "icon": "🌍",
        "color": "blue",
        "subtopics": [
            "Sociological and anthropological frameworks",
            "Economic and political analysis",
            "Research methods and data interpretation",
            "Cross-disciplinary reasoning",
        ],
    },
}

BB_CONTENT_MAP = {
    "Cell Biology": {
        "order": 1,
        "icon": "🔬",
        "color": "green",
        "subtopics": [
            "Cell structure and organelle function",
            "Cell division: mitosis and meiosis",
            "Membrane transport and cell signaling",
            "Cell metabolism and bioenergetics",
        ],
    },
    "Molecular Biology": {
        "order": 2,
        "icon": "🧬",
        "color": "purple",
        "subtopics": [
            "DNA replication and repair",
            "Transcription and RNA processing",
            "Translation and protein synthesis",
            "Regulation of gene expression",
        ],
    },
    "Genetics": {
        "order": 3,
        "icon": "🔗",
        "color": "blue",
        "subtopics": [
            "Mendelian genetics and inheritance patterns",
            "Population genetics and Hardy-Weinberg",
            "Genetic mutations and chromosomal abnormalities",
        ],
    },
    "Biochemistry": {
        "order": 4,
        "icon": "⚗️",
        "color": "amber",
        "subtopics": [
            "Amino acids and protein structure",
            "Enzyme kinetics and inhibition",
            "Carbohydrate metabolism (glycolysis, TCA, oxidative phosphorylation)",
            "Lipid structure and metabolism",
        ],
    },
}

PS_CONTENT_MAP = {
    "Psychology": {
        "order": 1,
        "icon": "🧠",
        "color": "purple",
        "subtopics": [
            "Biological bases of behavior and neuroscience",
            "Sensation, perception, and consciousness",
            "Cognition, memory, and learning",
            "Motivation, emotion, and stress",
            "Psychological disorders and treatment",
        ],
    },
    "Sociology": {
        "order": 2,
        "icon": "👥",
        "color": "blue",
        "subtopics": [
            "Social interaction, groups, and organizations",
            "Social stratification and inequality",
            "Demographics and health disparities",
            "Social influence and social change",
        ],
    },
}

SUBJECT_CONFIGS = {
    "cp":   {"content_map": CP_CONTENT_MAP,   "subject": "cp",   "standalone": True,  "passages_per_subtopic": 6, "questions_per_passage": 5},
    "cars": {"content_map": CARS_CONTENT_MAP, "subject": "cars", "standalone": False, "passages_per_subtopic": 8, "questions_per_passage": 6},
    "bb":   {"content_map": BB_CONTENT_MAP,   "subject": "bb",   "standalone": True,  "passages_per_subtopic": 6, "questions_per_passage": 5},
    "ps":   {"content_map": PS_CONTENT_MAP,   "subject": "ps",   "standalone": True,  "passages_per_subtopic": 6, "questions_per_passage": 5},
}

DIFFICULTY_LEVELS = {"easy": 3, "medium": 5, "hard": 8}


def _batch_difficulty(batch_num: int, num_batches: int) -> str:
    """25% easy → 50% medium → 25% hard distribution across batches."""
    quarter = max(1, num_batches // 4)
    if batch_num < quarter:
        return "easy"
    elif batch_num < num_batches - quarter:
        return "medium"
    else:
        return "hard"


def _make_slug(name: str) -> str:
    return name.lower().replace(" ", "-").replace("(", "").replace(")", "").replace(",", "")


class ContentGenerationWorkflow(Workflow):
    name: str = "MCAT Content Generation"
    description: str = "Generates topics, subtopics, and MCAT problems"

    async def run_generation(self, subject: str = "math") -> dict:
        """Execute the full content generation pipeline. Skips existing content."""
        config = SUBJECT_CONFIGS[subject]
        content_map = config["content_map"]
        subject_key = config["subject"]
        do_standalone = config["standalone"]
        passages_per_subtopic = config["passages_per_subtopic"]
        questions_per_passage = config["questions_per_passage"]
        problems_per_subtopic = get_problems_per_subtopic(subject_key)

        stats = {"topics": 0, "subtopics": 0, "problems": 0, "passages": 0, "skipped_topics": 0, "skipped_subtopics": 0, "skipped_problems": 0}

        # ── Step 1: Generate Topics ──
        print("\n══════════════════════════════════════")
        print(f"  Step 1: Generating Topics ({subject})")
        print("══════════════════════════════════════\n")

        saved_topics = {}  # name -> {id, ...}
        topics_to_generate = []

        for topic_name, meta in content_map.items():
            slug = _make_slug(topic_name)
            existing = get_topic_by_slug(slug)
            if existing:
                saved_topics[topic_name] = existing
                stats["skipped_topics"] += 1
                print(f"  ⏭ Topic already exists: {topic_name} (id: {existing['id'][:8]}...)")
            else:
                topics_to_generate.append((topic_name, meta))

        if topics_to_generate:
            topic_tasks = [
                generate_topic(
                    name=name,
                    subtopics=meta["subtopics"],
                    order=meta["order"],
                    icon=meta["icon"],
                    color=meta["color"],
                    subject=subject_key,
                )
                for name, meta in topics_to_generate
            ]
            topic_results = await asyncio.gather(*topic_tasks)

            for topic_data in topic_results:
                saved = save_topic(topic_data)
                saved_topics[topic_data["name"]] = saved
                stats["topics"] += 1
                print(f"  ✓ Saved topic: {topic_data['name']} (id: {saved['id'][:8]}...)")

        # ── Step 2: Generate Subtopics ──
        print("\n══════════════════════════════════════")
        print(f"  Step 2: Generating Subtopics ({subject})")
        print("══════════════════════════════════════\n")

        saved_subtopics = {}  # (topic_name, subtopic_name) -> {id, ...}
        subtopics_to_generate = []

        for topic_name, meta in content_map.items():
            topic_id = saved_topics[topic_name]["id"]
            for i, sub_name in enumerate(meta["subtopics"]):
                slug = _make_slug(sub_name)
                existing = get_subtopic(topic_id, slug)
                if existing:
                    saved_subtopics[(topic_name, sub_name)] = existing
                    stats["skipped_subtopics"] += 1
                    print(f"  ⏭ [{topic_name}] {sub_name} (exists)")
                else:
                    subtopics_to_generate.append((topic_name, sub_name, topic_id, i, meta["subtopics"]))

        if subtopics_to_generate:
            sub_tasks = [
                generate_subtopic(
                    name=sub_name,
                    topic_name=topic_name,
                    topic_id=topic_id,
                    order_index=order_idx,
                    all_subtopic_names=all_subs,
                    subject=subject_key,
                )
                for topic_name, sub_name, topic_id, order_idx, all_subs in subtopics_to_generate
            ]
            sub_results = await asyncio.gather(*sub_tasks)

            for (topic_name, sub_name, *_), sub_data in zip(subtopics_to_generate, sub_results):
                saved = save_subtopic(sub_data)
                saved_subtopics[(topic_name, sub_name)] = saved
                stats["subtopics"] += 1
                print(f"  ✓ [{topic_name}] {sub_name} (id: {saved['id'][:8]}...)")

        # ── Step 3: Generate Standalone Problems (science only) ──
        if do_standalone:
            print("\n══════════════════════════════════════")
            print(f"  Step 3: Generating Standalone Problems ({subject})")
            print("══════════════════════════════════════\n")

            num_batches = problems_per_subtopic // BATCH_SIZE

            for topic_name, meta in content_map.items():
                print(f"\n  📚 {topic_name}")
                for sub_name in meta["subtopics"]:
                    subtopic_id = saved_subtopics[(topic_name, sub_name)]["id"]
                    existing_count = get_problem_count(subtopic_id)

                    if existing_count >= problems_per_subtopic:
                        stats["skipped_problems"] += existing_count
                        print(f"    ⏭ {sub_name}: {existing_count} standalone already exist")
                        continue

                    batches_done = existing_count // BATCH_SIZE
                    batches_remaining = num_batches - batches_done

                    if batches_remaining <= 0:
                        stats["skipped_problems"] += existing_count
                        print(f"    ⏭ {sub_name}: {existing_count} standalone already exist")
                        continue

                    print(f"    📝 {sub_name} ({existing_count} exist, generating {batches_remaining * BATCH_SIZE} more): ", end="", flush=True)

                    total_saved = 0
                    for b in range(batches_done, num_batches):
                        try:
                            difficulty = _batch_difficulty(b, num_batches)
                            result = await generate_problems_batch(
                                subtopic_name=sub_name,
                                topic_name=topic_name,
                                subtopic_id=subtopic_id,
                                batch_number=b,
                                batch_size=BATCH_SIZE,
                                start_order_index=b * BATCH_SIZE,
                                subject=subject_key,
                                difficulty=difficulty,
                            )
                            saved = save_problems(result)
                            total_saved += len(saved)
                            print("█", end="", flush=True)
                        except Exception:
                            print("✗", end="", flush=True)
                        await asyncio.sleep(1)

                    stats["problems"] += total_saved
                    print(f" ({total_saved} problems)")
        else:
            print(f"\n  ⏭ Standalone problems skipped for {subject.upper()} (passage-only section)")

        # ── Step 4: Generate Passage-Based Problems ──
        print("\n══════════════════════════════════════")
        print(f"  Step 4: Generating Passage Questions ({subject})")
        print("══════════════════════════════════════\n")

        # Passage questions start after standalone (order_index 40+) for science; 0+ for CARS
        passage_order_start = problems_per_subtopic if do_standalone else 0

        for topic_name, meta in content_map.items():
            print(f"\n  📚 {topic_name}")
            for sub_name in meta["subtopics"]:
                subtopic_id = saved_subtopics[(topic_name, sub_name)]["id"]
                existing_passages = get_passage_count(subtopic_id)

                if existing_passages >= passages_per_subtopic:
                    print(f"    ⏭ {sub_name}: {existing_passages} passages already exist")
                    continue

                passages_remaining = passages_per_subtopic - existing_passages
                print(f"    📖 {sub_name} ({existing_passages} exist, generating {passages_remaining} passages): ", end="", flush=True)

                for p in range(existing_passages, passages_per_subtopic):
                    try:
                        start_idx = passage_order_start + (p * questions_per_passage)
                        result = await generate_passage_with_questions(
                            subtopic_name=sub_name,
                            topic_name=topic_name,
                            subtopic_id=subtopic_id,
                            section=subject_key,
                            passage_number=p,
                            questions_per_passage=questions_per_passage,
                            start_order_index=start_idx,
                        )
                        saved_passage = save_passage(result["passage"])
                        save_passage_problems(result["questions"], saved_passage["id"])
                        stats["passages"] += 1
                        stats["problems"] += len(result["questions"])
                        print("█", end="", flush=True)
                    except Exception:
                        print("✗", end="", flush=True)
                    await asyncio.sleep(1)

                print(f" ({passages_remaining} passages, {passages_remaining * questions_per_passage} questions)")

        return stats