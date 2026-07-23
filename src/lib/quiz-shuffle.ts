function lcg(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) | 0;
    return (s >>> 0) / 4294967296;
  };
}

function stringToSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (Math.imul(31, hash) + str.charCodeAt(i)) | 0;
  }
  return hash;
}

export function seededShuffle<T>(arr: T[], seedStr: string): T[] {
  const result = [...arr];
  const rand = lcg(stringToSeed(seedStr));
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function shuffleOptions(
  options: string[],
  userId: string,
  questionId: string
): string[] {
  return seededShuffle(options, userId + questionId);
}

export function getShuffledCorrectOption(
  originalOptions: string[],
  originalCorrectOption: number,
  userId: string,
  questionId: string
): number {
  const shuffled = shuffleOptions(originalOptions, userId, questionId);
  return shuffled.indexOf(originalOptions[originalCorrectOption]);
}
