"""
Subtopic Generator Agent — produces rich subtopic metadata for MCAT content.
"""

import json
from agno.agent import Agent
from agno.models.anthropic import Claude

SUBJECT_LABELS = {
    "cp": "MCAT Chemical & Physical Foundations (C/P)",
    "cars": "MCAT Critical Analysis & Reasoning Skills (CARS)",
    "bb": "MCAT Biological & Biochemical Foundations (B/B)",
    "ps": "MCAT Psychological, Social & Biological Foundations (P/S)",
}

subtopic_agent = Agent(
    name="MCAT Subtopic Generator",
    model=Claude(id="claude-sonnet-4-6"),
    description="You generate comprehensive MCAT subtopic metadata.",
    instructions=[
        "You are an expert MCAT curriculum designer with deep knowledge of the AAMC MCAT exam.",
        "Given a subtopic name, its parent topic context, and the MCAT section, generate rich metadata.",
        "Return ONLY valid JSON with these exact keys:",
        "- description: string (2-3 sentences describing the subtopic and its MCAT relevance)",
        "- learningObjectives: string[] (3-5 specific learning objectives)",
        "- keyFormulas: { latex: string, description: string }[] (key formulas/rules — for C/P and B/B use LaTeX for equations, for CARS and P/S use key concepts or frameworks)",
        "- commonMistakes: { mistake: string, correction: string, why: string }[] (3-5 common student mistakes)",
        "- tipsAndTricks: string[] (3-5 specific MCAT strategies for this subtopic)",
        "- difficulty: string ('easy' | 'medium' | 'hard')",
        "- estimatedMinutes: number (study time for this subtopic)",
        "- prerequisiteSubtopicSlugs: string[] (slugs of prerequisite subtopics, can be empty)",
        "- conceptualOverview: { definition: string, realWorldExample: string, satContext: string, visualDescription: string } (satContext field = MCAT context, name kept for DB compatibility)",
        "For C/P and B/B: use LaTeX notation like \\frac{a}{b}, x^2, \\sqrt{x} in keyFormulas.",
        "For CARS: keyFormulas should contain reading strategies and critical thinking frameworks.",
        "For P/S: keyFormulas should contain key psychological/sociological theories and models.",
        "Be specific to the actual MCAT exam content and AAMC guidelines.",
        "Never use em-dashes (—) in any text fields.",
        "Emojis are allowed but use them sparingly; do not overuse them.",
        "Return ONLY the JSON object, no markdown code fences or extra text.",
    ],
    markdown=False,
)


async def generate_subtopic(
    name: str,
    topic_name: str,
    topic_id: str,
    order_index: int,
    all_subtopic_names: list[str],
    subject: str = "math",
) -> dict:
    """Generate rich subtopic metadata via LLM."""
    subject_label = SUBJECT_LABELS.get(subject, "MCAT")
    prompt = (
        f"Subject: {subject_label}\n"
        f"Parent Topic: {topic_name}\n"
        f"Subtopic: {name}\n"
        f"Order Index (within topic): {order_index}\n"
        f"All subtopics in this topic: {', '.join(all_subtopic_names)}\n\n"
        "Generate the complete subtopic metadata JSON."
    )
    response = await subtopic_agent.arun(prompt)
    data = json.loads(response.content)

    slug = name.lower().replace(" ", "-").replace("(", "").replace(")", "").replace(",", "")
    return {
        "topic_id": topic_id,
        "slug": slug,
        "name": name,
        "order_index": order_index,
        "description": data["description"],
        "learning_objectives": data["learningObjectives"],
        "key_formulas": data["keyFormulas"],
        "common_mistakes": data["commonMistakes"],
        "tips_and_tricks": data["tipsAndTricks"],
        "difficulty": data["difficulty"],
        "estimated_minutes": data["estimatedMinutes"],
        "prerequisite_subtopic_slugs": data["prerequisiteSubtopicSlugs"],
        "conceptual_overview": data["conceptualOverview"],
    }
