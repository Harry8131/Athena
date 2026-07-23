PROBLEMS_PER_SUBTOPIC_DEFAULT = 70
PROBLEMS_PER_SUBTOPIC_CARS = 48
BATCH_SIZE = 5


def get_problems_per_subtopic(subject: str) -> int:
    """Return standard problem count based on MCAT subject."""
    return PROBLEMS_PER_SUBTOPIC_CARS if subject.lower() == "cars" else PROBLEMS_PER_SUBTOPIC_DEFAULT