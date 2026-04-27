const TOPIC_KEYWORDS: Record<string, string[]> = {
  bedtime: ["bedtime", "pajamas", "sleep", "night waking"],
  tantrums: ["tantrum", "meltdown", "screaming", "crying", "throwing"],
  "screen time": ["screen", "tablet", "tv", "phone", "youtube", "gaming"],
  homework: ["homework", "schoolwork", "study", "assignment"],
  "sibling conflict": ["sibling", "brother", "sister", "fighting each other"],
  aggression: ["hitting", "biting", "kicking", "pushing", "aggressive"],
  limits: ["limit", "boundary", "consequence", "discipline", "no", "refusing"],
  meals: ["dinner", "food", "eating", "meal", "snack"],
};

export function deriveConversationTitle(input: string, childName?: string | null) {
  const trimmed = input.replace(/\s+/g, " ").trim();
  const slice = trimmed.slice(0, 56);
  const suffix = trimmed.length > 56 ? "..." : "";

  if (childName) {
    return `${childName}: ${slice}${suffix}`;
  }

  return slice ? `${slice}${suffix}` : "New conversation";
}

export function extractTopicTags(text: string) {
  const lowerText = text.toLowerCase();

  return Object.entries(TOPIC_KEYWORDS)
    .filter(([, keywords]) => keywords.some((keyword) => lowerText.includes(keyword)))
    .map(([topic]) => topic);
}