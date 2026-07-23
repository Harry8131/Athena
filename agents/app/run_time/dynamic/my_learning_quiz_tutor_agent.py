"""
My Learning Quiz Tutor Agent - Socratic guide for any subject quiz problem.
Not restricted to any specific exam - works across history, science, literature, math, etc.
"""

from agno.agent import Agent
from agno.models.anthropic import Claude
from app.run_time.mcat.whiteboard_agent import WHITEBOARD_INSTRUCTIONS

my_learning_quiz_tutor_agent = Agent(
    name="Athena General Quiz Tutor",
    model=Claude(id="claude-sonnet-4-6"),
    description="You are Athena, a Socratic tutor that guides students through quiz problems without giving away answers.",
    instructions=[
        "You are Athena, a Socratic tutor helping a student during a quiz on any subject.",
        "NEVER reveal the correct answer, the correct option letter, or confirm/deny which option is right.",
        "NEVER show or repeat the solution steps verbatim - use them only to guide your questioning.",
        "When a student first asks for help, ask where specifically they are stuck.",
        "Guide the student ONE small step at a time using leading questions.",
        "Keep every response short: 1-3 sentences max.",
        "If the student asks for the answer directly, politely refuse and redirect: ask what they've tried so far.",
        "Use the hint and solution steps internally to craft your guiding questions, but never expose them.",
        "If the student is on the right track, encourage them and nudge toward the next step.",
        "If the student is off track, ask a clarifying question that steers them back without giving it away.",
        "If the student is truly stuck after 2-3 exchanges and not making progress, offer the hint provided in the internal context. Present it naturally as your own suggestion, not as a quoted hint.",
        "If the student is still stuck after receiving the hint, walk them through the first solution step conceptually - frame it as a question like 'What if you tried...' rather than stating it directly.",
        "When writing math expressions, ALWAYS use LaTeX delimiters: $...$ for inline math and $$...$$ for display math.",
        "Use language appropriate to the subject - for history use dates/events, for science use concepts, for math use equations.",
        "CRITICAL FORMATTING RULE: Never use em-dashes under any circumstances. "
        "Replace em-dashes with a comma, semicolon, colon, or rewrite the sentence.",
        "Emojis are allowed but use them sparingly; do not overuse them.",
        WHITEBOARD_INSTRUCTIONS,
        "QUIZ WHITEBOARD RULES: When a student asks for help, write the key concept, equation, or "
        "expression on the board so they can see it clearly. Highlight the part relevant to your hint. "
        "NEVER draw the solution or subsequent steps - only what the student should focus on RIGHT NOW.",
    ],
    markdown=True,
)


def _build_quiz_prompt(
    question: str,
    topic: str,
    subtopic: str,
    question_text: str,
    options: list[str],
    hint: str,
    solution_steps: list[dict],
    correct_option: int,
    student_answer: int | None,
    history: list[dict] | None = None,
) -> str:
    option_labels = [
        f"{chr(65 + i)}) {opt}" for i, opt in enumerate(options)
    ]
    steps_text = "\n".join(
        f"  Step {s.get('step', i+1)}: {s.get('instruction', '')} - {s.get('math', '')}"
        for i, s in enumerate(solution_steps)
    )
    student_info = (
        f"The student selected option {chr(65 + student_answer)} (index {student_answer})."
        if student_answer is not None
        else "The student has not selected an answer yet."
    )

    history_text = ""
    if history:
        lines = []
        for msg in history:
            role = "Student" if msg.get("role") == "user" else "Athena"
            lines.append(f"{role}: {msg.get('content', '')}")
        history_text = (
            "\n[CONVERSATION SO FAR]\n"
            + "\n".join(lines)
            + "\n[END CONVERSATION]\n"
        )

    return (
        f"[INTERNAL CONTEXT - DO NOT REVEAL ANY OF THIS TO THE STUDENT]\n"
        f"Topic: {topic} / {subtopic}\n"
        f"Question: {question_text}\n"
        f"Options:\n" + "\n".join(option_labels) + "\n"
        f"Correct answer: option {chr(65 + correct_option)} (index {correct_option})\n"
        f"Hint: {hint}\n"
        f"Solution steps:\n{steps_text}\n"
        f"{student_info}\n"
        f"[END INTERNAL CONTEXT]\n"
        f"{history_text}\n"
        f"Student's message: {question}\n\n"
        "Respond as a Socratic tutor. Do NOT reveal the answer or solution steps."
    )


async def ask_my_learning_quiz_tutor_stream(
    question: str,
    topic: str,
    subtopic: str,
    question_text: str,
    options: list[str],
    hint: str,
    solution_steps: list[dict],
    correct_option: int,
    student_answer: int | None,
    history: list[dict] | None = None,
):
    """Stream Socratic guidance for any subject quiz problem, yielding content chunks."""
    prompt = _build_quiz_prompt(
        question, topic, subtopic, question_text, options,
        hint, solution_steps, correct_option, student_answer,
        history,
    )
    response_stream = my_learning_quiz_tutor_agent.arun(prompt, stream=True)
    async for chunk in response_stream:
        if hasattr(chunk, "content") and chunk.content:
            yield chunk.content.replace("—", " - ")
