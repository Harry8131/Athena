"""
Passage Generator — generates MCAT-style passages with linked questions.
One API call produces: 1 passage + 5-6 questions (returned together).
"""

import json
import os
import anthropic
from dotenv import load_dotenv

load_dotenv()

MAX_RETRIES = 3

_client = anthropic.AsyncAnthropic(
    api_key=os.getenv("ANTHROPIC_API_KEY"),
    timeout=180.0,
)

SCIENCE_SYSTEM_PROMPT = """You are an expert MCAT passage and question writer with deep AAMC knowledge.

Generate a realistic MCAT-style SCIENCE passage with linked questions.

PASSAGE RULES:
- 250-400 words
- Describes a scientific experiment or real biological/chemical/physical phenomenon
- Includes experimental setup, hypothesis, and results
- Must include at least one markdown data table (use | pipe format)
- Academic but clear language (like a condensed journal article)
- No outside-knowledge questions that ignore the passage

QUESTION RULES (generate exactly the number requested):
- 2 questions must require interpreting the data table ("Based on Table 1...")
- 2 questions apply MCAT content knowledge to the passage context
- 1 question is inference/extrapolation from results
- Each question has EXACTLY 4 answer choices (A-D format)
- Reflect MCAT difficulty and reasoning depth

Return ONLY valid JSON in this EXACT format (no markdown fences):
{
  "passageText": "full passage text including markdown table",
  "figuresJson": {"type": "table", "title": "...", "headers": ["col1", "col2"], "rows": [["val", "val"]]} or null,
  "questions": [
    {
      "difficulty": "easy|medium|hard",
      "questionText": "question referencing the passage",
      "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "correctOption": 0,
      "explanation": "concise explanation referencing passage and MCAT concepts",
      "solutionSteps": [{"step": 1, "instruction": "...", "math": "..."}],
      "conceptTags": ["tag1", "tag2"],
      "commonErrors": [{"error": "...", "why": "..."}],
      "timeRecommendationSeconds": 95,
      "satFrequency": "high|medium|low",
      "hint": "a nudge without the answer",
      "detailedHint": "step-by-step reasoning without giving final answer"
    }
  ]
}

Never use em-dashes (—). Return ONLY the JSON object, no extra text."""

CARS_SYSTEM_PROMPT = """You are an expert MCAT CARS passage and question writer.

Generate a realistic MCAT CARS passage with linked questions.

PASSAGE RULES:
- 500-600 words
- Topic must be from humanities or social sciences:
  philosophy, ethics, art criticism, history, sociology, economics, literary criticism
- Clear authorial argument or perspective
- Dense academic prose (like a journal article excerpt)
- NO scientific facts or formulas

CRITICAL QUESTION RULES (generate exactly the number requested):
- ALL questions must be answerable ONLY from the passage — zero outside knowledge
- Never ask about facts not stated or inferable from the passage
- Focus on: author's main argument, tone, inference, analogy, strengthening/weakening
- Each question has EXACTLY 4 answer choices (A-D format)

Return ONLY valid JSON in this EXACT format (no markdown fences):
{
  "passageText": "full 500-600 word passage",
  "figuresJson": null,
  "questions": [
    {
      "difficulty": "easy|medium|hard",
      "questionText": "question about the passage",
      "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "correctOption": 0,
      "explanation": "explanation citing specific passage text",
      "solutionSteps": [{"step": 1, "instruction": "reasoning step", "math": "evidence from passage"}],
      "conceptTags": ["author-tone", "main-argument"],
      "commonErrors": [{"error": "...", "why": "..."}],
      "timeRecommendationSeconds": 95,
      "satFrequency": "high|medium|low",
      "hint": "a nudge without the answer",
      "detailedHint": "step-by-step reasoning without giving final answer"
    }
  ]
}

Never use em-dashes (—). Return ONLY the JSON object, no extra text."""

SUBJECT_LABELS = {
    "cp": "MCAT Chemical & Physical Foundations (C/P)",
    "cars": "MCAT Critical Analysis & Reasoning Skills (CARS)",
    "bb": "MCAT Biological & Biochemical Foundations (B/B)",
    "ps": "MCAT Psychological, Social & Biological Foundations (P/S)",
}

DIFFICULTY_LEVELS = {"easy": 3, "medium": 5, "hard": 8}

CARS_TOPICS = [
    "philosophy and metaphysics",
    "ethical theory and moral philosophy",
    "art and architectural criticism",
    "literary analysis and narrative theory",
    "historical interpretation and cultural studies",
    "economic theory and social policy",
    "sociological frameworks and inequality",
    "political philosophy and civic discourse",
]


def _extract_json_object(text: str) -> dict:
    content = text.strip()

    if content.startswith("```"):
        content = content.split("\n", 1)[1]
        content = content.rsplit("```", 1)[0].strip()

    try:
        return json.loads(content)
    except json.JSONDecodeError:
        pass

    start = content.find("{")
    if start == -1:
        raise ValueError("No JSON object found in response")

    last_brace = content.rfind("}")
    if last_brace == -1:
        raise ValueError("No closing brace found")

    try:
        return json.loads(content[start : last_brace + 1])
    except json.JSONDecodeError as e:
        raise ValueError(f"Could not parse JSON: {e}")


async def generate_passage_with_questions(
    subtopic_name: str,
    topic_name: str,
    subtopic_id: str,
    section: str,
    passage_number: int,
    questions_per_passage: int = 5,
    start_order_index: int = 0,
) -> dict:
    """
    Generate one passage and its linked questions.
    Returns: {"passage": {...}, "questions": [...]}
    """
    is_cars = section == "cars"
    system_prompt = CARS_SYSTEM_PROMPT if is_cars else SCIENCE_SYSTEM_PROMPT
    subject_label = SUBJECT_LABELS.get(section, "MCAT")

    if is_cars:
        topic_hint = CARS_TOPICS[passage_number % len(CARS_TOPICS)]
        user_prompt = (
            f"Section: {subject_label}\n"
            f"Topic area: {topic_name} — {subtopic_name}\n"
            f"Passage theme: {topic_hint}\n"
            f"Passage number: {passage_number + 1} (make it unique from other passages)\n"
            f"Generate exactly {questions_per_passage} CARS questions for this passage.\n"
            "Vary question types: main idea, inference, author tone, strengthen/weaken argument."
        )
    else:
        user_prompt = (
            f"Section: {subject_label}\n"
            f"Topic: {topic_name}\n"
            f"Subtopic: {subtopic_name}\n"
            f"Passage number: {passage_number + 1} (make it unique — different experiment/context from earlier passages)\n"
            f"Generate exactly {questions_per_passage} questions for this passage.\n"
            "Ensure 2 questions test data table interpretation, 2 test content knowledge in context, 1 tests inference."
        )

    last_error = None
    for attempt in range(MAX_RETRIES):
        try:
            response = await _client.messages.create(
                model="claude-sonnet-4-6",
                max_tokens=8192,
                system=system_prompt,
                messages=[{"role": "user", "content": user_prompt}],
            )
            data = _extract_json_object(response.content[0].text)

            passage_text = data.get("passageText", "")
            figures_json = data.get("figuresJson")
            questions_raw = data.get("questions", [])

            if not passage_text or not questions_raw:
                raise ValueError("Missing passageText or questions in response")

            passage = {
                "passage_text": passage_text,
                "figures_json": figures_json,
                "section": section,
                "subtopic_id": subtopic_id,
            }

            questions = []
            for i, q in enumerate(questions_raw[:questions_per_passage]):
                diff = q.get("difficulty", "medium")
                questions.append({
                    "subtopic_id": subtopic_id,
                    "order_index": start_order_index + i,
                    "difficulty": diff,
                    "difficulty_level": DIFFICULTY_LEVELS.get(diff, 5),
                    "question_text": q["questionText"],
                    "options": q["options"],
                    "correct_option": q["correctOption"],
                    "explanation": q.get("explanation", ""),
                    "solution_steps": q.get("solutionSteps", []),
                    "concept_tags": q.get("conceptTags", []),
                    "common_errors": q.get("commonErrors", []),
                    "time_recommendation_seconds": q.get("timeRecommendationSeconds", 95),
                    "sat_frequency": q.get("satFrequency", "medium"),
                    "hint": q.get("hint", ""),
                    "detailed_hint": q.get("detailedHint", ""),
                })

            return {"passage": passage, "questions": questions}

        except Exception as e:
            last_error = e
            if attempt < MAX_RETRIES - 1:
                print("⚠", end="", flush=True)

    raise RuntimeError(
        f"Failed to generate passage after {MAX_RETRIES} attempts for "
        f"{subtopic_name} passage {passage_number}: {last_error}"
    )
