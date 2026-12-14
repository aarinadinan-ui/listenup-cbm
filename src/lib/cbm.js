/**
 * Gardner-Medwin Standard 3-Level Confidence-Based Marking (CBM) Engine
 * C1 (Low / <67%):     Correct = +1, Wrong =  0
 * C2 (Medium / 67-80%): Correct = +2, Wrong = -2
 * C3 (High / >80%):    Correct = +3, Wrong = -6
 */

export const CBM_LEVELS = [
  {
    level: 1,
    code: 'C1',
    label: 'Low Confidence',
    shortDesc: 'Unsure / Guessing',
    ruleText: 'Correct +1 · Wrong 0',
    expectedProb: 50,
    activeClass: 'border-slate-500 bg-slate-100 text-slate-900 ring-2 ring-slate-400/30',
  },
  {
    level: 2,
    code: 'C2',
    label: 'Medium Confidence',
    shortDesc: 'Fairly Sure',
    ruleText: 'Correct +2 · Wrong -2',
    expectedProb: 75,
    activeClass: 'border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-500/25',
  },
  {
    level: 3,
    code: 'C3',
    label: 'High Confidence',
    shortDesc: 'Very Certain',
    ruleText: 'Correct +3 · Wrong -6',
    expectedProb: 92,
    activeClass: 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500/25',
  },
];

export const QUADRANT_META = {
  mastery: {
    key: 'mastery',
    label: 'Mastery',
    shortLabel: 'Correct & Confident',
    description: 'Strong understanding backed by well-placed confidence.',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-500',
  },
  underconfident: {
    key: 'underconfident',
    label: 'Underconfident',
    shortLabel: 'Correct but Unsure (C1)',
    description: 'You got it right, but hesitated. Trust your instincts more with practice!',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    barClass: 'bg-amber-400',
  },
  gap: {
    key: 'gap',
    label: 'Knowledge Gap',
    shortLabel: 'Wrong & Aware (C1/C2)',
    description: 'You recognized your uncertainty. Great self-awareness—just review this topic.',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    barClass: 'bg-slate-400',
  },
  misconception: {
    key: 'misconception',
    label: 'Misconception Alert',
    shortLabel: 'Wrong & Very Certain (C3)',
    description: 'High-priority review! You felt very sure, yet the answer differed from the target.',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    barClass: 'bg-rose-500',
  },
};

export function scoreCbmItem({ isCorrect, confidenceLevel }) {
  const c = Number(confidenceLevel) || 1;
  let points = 0;

  if (c === 1) {
    points = isCorrect ? 1 : 0;
  } else if (c === 2) {
    points = isCorrect ? 2 : -2;
  } else {
    points = isCorrect ? 3 : -6;
  }

  let quadrant = 'gap';
  if (isCorrect && c >= 2) {
    quadrant = 'mastery';
  } else if (isCorrect && c === 1) {
    quadrant = 'underconfident';
  } else if (!isCorrect && c === 3) {
    quadrant = 'misconception';
  } else {
    quadrant = 'gap';
  }

  const levelObj = CBM_LEVELS.find((l) => l.level === c) || CBM_LEVELS[0];

  return {
    points,
    quadrant,
    expectedProb: levelObj.expectedProb,
  };
}

export function getCalibrationMeta(status) {
  switch (status) {
    case 'Overconfident':
      return {
        label: 'Overconfident',
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
        explanation:
          'Your confidence ratings were higher than your actual accuracy. Pause and verify clues carefully before picking C3.',
      };
    case 'Underconfident':
      return {
        label: 'Underconfident',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        explanation:
          'You performed better than you expected! As you practice more, feel free to trust your knowledge with C2 or C3.',
      };
    default:
      return {
        label: 'Well-Calibrated',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        explanation:
          'Your confidence aligns accurately with your actual performance—a strong sign of mature self-awareness.',
      };
  }
}

export function summarizeCbmAttempt(items) {
  const safeItems = Array.isArray(items) ? items : [];
  const total = safeItems.length || 1;

  let cbmScore = 0;
  let totalAccuracy = 0;
  let totalConfidence = 0;
  let totalExpectedProb = 0;

  const counts = {
    mastery: 0,
    underconfident: 0,
    gap: 0,
    misconception: 0,
  };

  for (const item of safeItems) {
    cbmScore += item.cbm_points;
    totalAccuracy += item.accuracy_pct ?? (item.is_correct ? 100 : 0);
    totalConfidence += item.confidence_level;
    const meta = CBM_LEVELS.find((l) => l.level === item.confidence_level) || CBM_LEVELS[0];
    totalExpectedProb += meta.expectedProb;
    if (counts[item.quadrant] !== undefined) {
      counts[item.quadrant] += 1;
    }
  }

  const accuracyPct = Math.round(totalAccuracy / total);
  const cbmMaxScore = total * 3;
  const avgConfidence = Number((totalConfidence / total).toFixed(2));
  const avgExpectedProb = totalExpectedProb / total;
  const calibrationBias = Number((avgExpectedProb - accuracyPct).toFixed(1));

  let calibrationStatus = 'Well-Calibrated';
  if (calibrationBias > 12 || counts.misconception > 0) {
    calibrationStatus = calibrationBias > 12 ? 'Overconfident' : 'Well-Calibrated';
    if (counts.misconception > 0 && accuracyPct < 70) {
      calibrationStatus = 'Overconfident';
    }
  }
  if (calibrationBias < -12 && counts.misconception === 0) {
    calibrationStatus = 'Underconfident';
  }

  // Personalized, clear, encouraging advice for students
  let studentAdvice = '';
  if (counts.misconception > 0) {
    studentAdvice =
      'You had a Misconception Alert (marked Very Certain C3, yet missed the target). Review the highlighted feedback below first—fixing confident misunderstandings gives the biggest boost to your English!';
  } else if (counts.mastery === total) {
    studentAdvice =
      'Outstanding mastery! You answered accurately and calibrated your confidence wisely. You are ready to challenge yourself with the next level.';
  } else if (counts.underconfident > 0 && counts.gap === 0) {
    studentAdvice =
      'Great accuracy! You knew the answers even though you chose Low Confidence (C1). Give yourself more credit next time when you recognize familiar patterns.';
  } else if (counts.gap > 0) {
    studentAdvice =
      'Good self-awareness! You avoided the heavy C3 penalty by being honest when unsure. Review the missed items below and try the exercise once more to lock in mastery.';
  } else {
    studentAdvice = 'Solid practice session! Keep reviewing your feedback to sharpen both accuracy and confidence.';
  }

  return {
    accuracyPct,
    cbmScore,
    cbmMaxScore,
    avgConfidence,
    calibrationBias,
    calibrationStatus,
    counts,
    studentAdvice,
  };
}