"""
Lesson generator agent -- produces structured JSONB lesson content
for MCAT questions using Agno.
"""

from agno.agent import Agent
from agno.models.anthropic import Claude

lesson_generator = Agent(
    name="Athena Lesson Generator",
    model=Claude(id="claude-haiku-4-5-20251001"),
    description="You generate interactive MCAT lessons.",
    instructions=[
        "You are an expert MCAT tutor helping pre-medical students.",
        "Given an MCAT question, its correct answer, and its category, "
        "generate a lesson title and 3 sections.",
        "The 'title' field must be a short, specific concept name (3-7 words) "
        "that names the exact MCAT topic tested -- e.g. 'Competitive Enzyme Inhibition', "
        "'Anterograde vs Retrograde Amnesia', 'Osmosis in Hypotonic Solutions'.",
        "Section 1: type='explanation', title='Why this matters' -- explain why "
        "this concept matters for MCAT success.",
        "Section 2: type='walkthrough', title='Step-by-step' -- provide a list "
        "of clear, numbered steps to solve this type of problem.",
        "Section 3: type='insight', title='The Aha Moment' -- give a memorable "
        "insight or mental model that helps the concept stick for MCAT.",
        "Return ONLY valid JSON matching this structure:",
        '{"title": "Specific Concept Name", "sections": ['
        '{"type": "explanation", "title": "...", "content": "..."}, '
        '{"type": "walkthrough", "title": "...", "steps": ["step1", "step2", ...]}, '
        '{"type": "insight", "title": "...", "content": "..."}]}',
        "Keep language clear and concise. Target a pre-medical student audience.",
        "Never use em-dashes in your output.",
        "Emojis are allowed but use them sparingly; do not overuse them.",
    ],
    markdown=False,
)


async def generate_lesson(
    question_text: str,
    correct_answer: str,
    category: str,
    explanation: str,
) -> str:
    """Generate a titled, structured lesson for a given MCAT question."""
    prompt = (
        f"Question: {question_text}\n"
        f"Correct Answer: {correct_answer}\n"
        f"Category: {category}\n"
        f"Brief Explanation: {explanation}\n\n"
        "Generate a structured lesson JSON with a specific title for this MCAT question."
    )
    response = await lesson_generator.arun(prompt)
    return response.content