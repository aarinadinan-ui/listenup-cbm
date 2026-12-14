const CONTRACTION_MAP = {
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "can't": 'cannot',
  "couldn't": 'could not',
  "won't": 'will not',
  "wouldn't": 'would not',
  "shouldn't": 'should not',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "haven't": 'have not',
  "hasn't": 'has not',
  "hadn't": 'had not',
  "i'm": 'i am',
  "i've": 'i have',
  "i'll": 'i will',
  "i'd": 'i would',
  "you're": 'you are',
  "you've": 'you have',
  "you'll": 'you will',
  "we're": 'we are',
  "we've": 'we have',
  "we'll": 'we will',
  "they're": 'they are',
  "they've": 'they have',
  "they'll": 'they will',
  "it's": 'it is',
  "that's": 'that is',
  "there's": 'there is',
  "let's": 'let us',
  "he's": 'he is',
  "she's": 'she is',
  "o'clock": 'o clock',
};

export function normalizeWords(text) {
  if (!text || typeof text !== 'string') return [];

  let cleaned = text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ');

  const rawTokens = cleaned.trim().split(/\s+/).filter(Boolean);
  const expanded = [];

  for (const token of rawTokens) {
    const mapped = CONTRACTION_MAP[token];
    if (mapped) {
      expanded.push(...mapped.split(' '));
    } else {
      expanded.push(token.replace(/^'+|'+$/g, ''));
    }
  }

  return expanded.filter(Boolean);
}

/**
 * Word-level Levenshtein alignment between expected target text and learner input.
 */
export function compareTexts(expectedText, actualText) {
  const original = normalizeWords(expectedText);
  const typed = normalizeWords(actualText);

  const m = original.length;
  const n = typed.length;

  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const subCost = original[i - 1] === typed[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + subCost);
    }
  }

  let i = m;
  let j = n;
  const ops = [];

  while (i > 0 || j > 0) {
    if (
      i > 0 &&
      j > 0 &&
      dp[i][j] === dp[i - 1][j - 1] + (original[i - 1] === typed[j - 1] ? 0 : 1)
    ) {
      ops.unshift({
        type: original[i - 1] === typed[j - 1] ? 'ok' : 'wrong',
        word: original[i - 1],
        typed: typed[j - 1],
      });
      i -= 1;
      j -= 1;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      ops.unshift({ type: 'missing', word: original[i - 1], typed: '' });
      i -= 1;
    } else {
      ops.unshift({ type: 'extra', word: typed[j - 1], typed: typed[j - 1] });
      j -= 1;
    }
  }

  const correctCount = ops.filter((o) => o.type === 'ok').length;
  const errorCount = ops.filter((o) => o.type !== 'ok').length;
  const denominator = Math.max(m, 1);
  // Penalize excessive extra random words slightly while keeping score 0..100
  const extraCount = ops.filter((o) => o.type === 'extra').length;
  const rawPct = ((correctCount - extraCount * 0.25) / denominator) * 100;
  const accuracyPct = Math.max(0, Math.min(100, Math.round(rawPct)));

  return {
    accuracyPct,
    correctCount,
    errorCount,
    totalExpected: m,
    ops,
  };
}