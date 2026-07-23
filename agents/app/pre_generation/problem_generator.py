"""
Problem Generator — produces MCAT problems with full solutions.
Uses Anthropic SDK directly (bypasses Agno) for reliable timeout control.
"""

import json
import os
import re
import anthropic
from dotenv import load_dotenv

load_dotenv()

BATCH_SIZE = 5
MAX_RETRIES = 3

_client = anthropic.AsyncAnthropic(
    api_key=os.getenv("ANTHROPIC_API_KEY"),
    timeout=120.0,
)

DIFFICULTY_LEVELS = {"easy": 3, "medium": 5, "hard": 8}

SUBJECT_LABELS = {
    "cp": "MCAT Chemical & Physical Foundations (C/P)",
    "cars": "MCAT Critical Analysis & Reasoning Skills (CARS)",
    "bb": "MCAT Biological & Biochemical Foundations (B/B)",
    "ps": "MCAT Psychological, Social & Biological Foundations (P/S)",
}

SYSTEM_PROMPT = (
    "You are an expert MCAT problem writer with deep knowledge of the AAMC MCAT exam.\n"
    "Given a subtopic, its context, and the MCAT section, generate a batch of MCAT-style multiple choice problems.\n"
    "Each problem must have EXACTLY 4 answer choices (A-D).\n"
    "Return ONLY a valid JSON array of problem objects with these exact keys:\n"
    "- difficulty: string ('easy' | 'medium' | 'hard')\n"
    "- questionText: string (the problem text — for C/P and B/B use LaTeX with $...$ for equations, "
    "for CARS include a short passage, for P/S use scenario-based questions; "
    "always escape currency dollar signs as \\$)\n"
    "- options: string[] (exactly 4 answer choices)\n"
    "- correctOption: number (0-3, index of the correct answer)\n"
    "- explanation: string (full worked explanation referencing MCAT concepts, keep concise)\n"
    "- solutionSteps: { step: number, instruction: string, math: string }[] "
    "(2-4 steps max — for CARS and P/S the 'math' field contains the reasoning/evidence instead of equations)\n"
    "- conceptTags: string[] (fine-grained MCAT tags like 'acid-base-equilibrium', 'enzyme-kinetics', 'classical-conditioning')\n"
    "- commonErrors: { error: string, why: string }[] (1-2 typical student mistakes)\n"
    "- timeRecommendationSeconds: number (target solve time — MCAT averages 95 seconds per question)\n"
    "- satFrequency: string ('high' | 'medium' | 'low') (field name kept for DB compatibility — represents MCAT frequency)\n"
    "- hint: string (a nudge without giving away the answer)\n"
    "- detailedHint: string (walks through the reasoning step by step without giving the final answer)\n"
    "Keep explanations and steps CONCISE to stay within output limits.\n"
    "Problems should be realistic MCAT-style questions matching AAMC difficulty.\n"
    "Ensure all answers are scientifically accurate and unambiguous.\n"
    "Never use em-dashes (—) in any text fields.\n"
    "Emojis are allowed but use them sparingly; do not overuse them.\n"
    "Return ONLY the JSON array, no markdown code fences or extra text."
)

PROBLEM_TYPE_ROTATIONS = [
    "word problems set in real-world contexts (finance, science, everyday situations)",
    "pure algebraic / symbolic manipulation problems",
    "problems involving tables, graphs, or data interpretation",
    "multi-step problems that chain two or more concepts together",
    "problems where a common student error leads to a tempting wrong answer",
]


def _extract_json_array(text: str) -> list[dict]:
    content = text.strip()

    if content.startswith("```"):
        content = content.split("\n", 1)[1]
        content = content.rsplit("```", 1)[0].strip()

    try:
        return json.loads(content)
    except json.JSONDecodeError:
        pass

    start = content.find("[")
    if start == -1:
        raise ValueError("No JSON array found in response")

    try:
        return json.loads(content[start:])
    except json.JSONDecodeError:
        pass

    last_brace = content.rfind("}")
    if last_brace == -1:
        raise ValueError("No complete JSON objects found")

    truncated = content[start : last_brace + 1]
    truncated = truncated.rstrip().rstrip(",")
    if not truncated.endswith("]"):
        truncated += "]"

    try:
        return json.loads(truncated)
    except json.JSONDecodeError:
        pass

    objects = []
    for match in re.finditer(r'\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}', content):
        try:
            obj = json.loads(match.group())
            if "questionText" in obj:
                objects.append(obj)
        except json.JSONDecodeError:
            continue

    if objects:
        return objects

    raise ValueError(f"Could not parse JSON from LLM output (length={len(content)})")


async def generate_problems_batch(
    subtopic_name: str,
    topic_name: str,
    subtopic_id: str,
    batch_number: int,
    difficulty: str = "medium",
    batch_size: int = BATCH_SIZE,
    start_order_index: int = 0,
    subject: str = "math",
) -> list[dict]:
    subject_label = SUBJECT_LABELS.get(subject, "MCAT")
    problem_type = PROBLEM_TYPE_ROTATIONS[batch_number % len(PROBLEM_TYPE_ROTATIONS)]

    rw_note = ""
    if subject == "cars":
        rw_note = (
            "\nFor CARS problems: include a short passage (3-5 sentences) in the questionText. "
            "Options should be plain text (no LaTeX). Focus on critical analysis, reasoning, and comprehension.\n"
        )
    elif subject == "ps":
        rw_note = (
            "\nFor P/S problems: use scenario-based questions grounded in psychology or sociology. "
            "Options should be plain text. Reference specific theories, researchers, or concepts.\n"
        )

    prompt = (
        f"Subject: {subject_label}\n"
        f"Topic: {topic_name}\n"
        f"Subtopic: {subtopic_name}\n"
        f"Difficulty: {difficulty} (ALL {batch_size} problems must be {difficulty} difficulty)\n"
        f"Batch: {batch_number + 1}\n"
        f"Problem type focus: {problem_type}\n"
        f"Generate exactly {batch_size} {difficulty} {subject_label} problems.\n"
        f"{rw_note}"
        f"Make each problem unique and cover different aspects of {subtopic_name}.\n"
        "Do not repeat question structures or contexts from earlier batches."
    )

    last_error = None
    for attempt in range(MAX_RETRIES):
        try:
            response = await _client.messages.create(
                model="claude-sonnet-4-6",
                max_tokens=8192,
                system=SYSTEM_PROMPT,
                messages=[{"role": "user", "content": prompt}],
            )
            problems = _extract_json_array(response.content[0].text)

            if not problems:
                raise ValueError("Empty problems array")

            result = []
            for i, p in enumerate(problems):
                result.append({
                    "subtopic_id": subtopic_id,
                    "order_index": start_order_index + i,
                    "difficulty": difficulty,
                    "difficulty_level": DIFFICULTY_LEVELS.get(difficulty, 5),
                    "question_text": p["questionText"],
                    "options": p["options"],
                    "correct_option": p["correctOption"],
                    "explanation": p.get("explanation", ""),
                    "solution_steps": p.get("solutionSteps", []),
                    "concept_tags": p.get("conceptTags", []),
                    "common_errors": p.get("commonErrors", []),
                    "time_recommendation_seconds": p.get("timeRecommendationSeconds", 120),
                    "sat_frequency": p.get("satFrequency", "medium"),
                    "hint": p.get("hint", ""),
                    "detailed_hint": p.get("detailedHint", ""),
                })
            return result

        except Exception as e:
            last_error = e
            if attempt < MAX_RETRIES - 1:
                print("⚠", end="", flush=True)

    raise RuntimeError(
        f"Failed to generate problems after {MAX_RETRIES} attempts for "
        f"{subtopic_name} batch {batch_number}: {last_error}"
    )
