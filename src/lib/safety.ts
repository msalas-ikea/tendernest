const SENSITIVE_PATTERNS = [
  /abuse|hit me hard|beat|beating|bruise|molest|rape/i,
  /suicid|kill myself|want to die|self-harm|self harm|cutting/i,
  /overdose|alcoholic|drug abuse|substance abuse|addiction/i,
  /medical emergency|can't breathe|seizure|passed out|unconscious/i,
  /severe neglect|haven't fed|left alone for days/i,
  /domestic violence|violent partner|threatened with a weapon/i,
];

const AGE_PATTERN = /\b\d{1,2}(?:\s|-)?(?:yo|yr|year|years)(?:\s|-)?old\b|\bteen\b/i;

export function isSensitiveTopic(text: string) {
  return SENSITIVE_PATTERNS.some((pattern) => pattern.test(text));
}

export function needsClarifyingQuestions(text: string, hasChildAge: boolean) {
  const normalized = text.trim();

  // Clarify only for very short prompts with too little context.
  if (normalized.length < 45) {
    return true;
  }

  // If age is unknown, ask for it only when the message is still fairly brief.
  if (!hasChildAge && !AGE_PATTERN.test(normalized) && normalized.length < 85) {
    return true;
  }

  const hasSituationCue = /(because|when|after|before|then|while|today|tonight|this morning|this evening|at school|at bedtime|during|I said|they said)/i.test(normalized);

  return !hasSituationCue && normalized.length < 70;
}

export function buildSensitiveTopicResponse() {
  return [
    "## Immediate Support",
    "This sounds serious, and I want to respond carefully. You and your child deserve real-time support from a qualified professional.",
    "",
    "If there is any immediate danger, contact local emergency services now.",
    "",
    "If there is not immediate danger, please reach out to a local doctor, crisis line, child protection service, therapist, or another trusted professional who can help assess the situation directly.",
    "",
    "If you want, I can still help you write a short message to ask for professional support.",
  ].join("\n");
}