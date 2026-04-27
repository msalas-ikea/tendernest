export const PERSONALITY_TRAIT_OPTIONS = [
  "Sensitive",
  "Energetic / Active",
  "Shy / Reserved",
  "Strong-willed",
  "Curious",
  "Playful",
  "Cautious",
  "Independent",
  "Affectionate",
  "Perfectionist",
  "Easygoing",
  "Big Feelings",
] as const;

const CHILD_AVATARS = ["fox", "bear", "bunny", "otter", "cat", "owl", "deer", "koala"] as const;

const AVATAR_EMOJIS: Record<(typeof CHILD_AVATARS)[number], string> = {
  fox: "🦊",
  bear: "🐻",
  bunny: "🐰",
  otter: "🦦",
  cat: "🐱",
  owl: "🦉",
  deer: "🦌",
  koala: "🐨",
};

export function getRandomAvatar() {
  return CHILD_AVATARS[Math.floor(Math.random() * CHILD_AVATARS.length)];
}

export function normalizeAvatar(avatar: string | null | undefined) {
  return CHILD_AVATARS.includes(avatar as (typeof CHILD_AVATARS)[number]) ? avatar : "fox";
}

export function getAvatarEmoji(avatar: string) {
  return AVATAR_EMOJIS[normalizeAvatar(avatar)] ?? "🦊";
}

export function normalizeTraits(input: string | string[] | null | undefined) {
  if (Array.isArray(input)) {
    return input.map((item) => item.trim()).filter(Boolean);
  }

  return (input ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}