import OpenAI from "openai";

import { buildPromptContext, TENDERNEST_SYSTEM_PROMPT } from "@/lib/systemPrompt";

type GuidanceInput = {
  message: string;
  child?: {
    name?: string | null;
    age?: number | null;
    personalityTraits?: string[];
  } | null;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
};

function buildFallbackGuidance(input: GuidanceInput) {
  const childAge = input.child?.age;
  const ageText = typeof childAge === "number" ? `${childAge}-year-olds` : "children at this stage";

  return [
    "## Normalization & Validation",
    `It makes sense that this feels hard. Many parents feel stretched when the same moment keeps repeating, especially when everyone is already tired or activated.`,
    "",
    "## Age/Stage Context",
    `Behavior like this is common for ${ageText}, especially when a child is protecting autonomy, moving between activities, or struggling with a big feeling they cannot organize yet.`,
    "",
    "## Parent Reflection",
    "You may be needing steadiness, backup, or simply a pause. A useful question is: what would help you stay calm enough to lead without going rigid?",
    "",
    "## Child Perspective",
    "Your child may be communicating overwhelm, frustration, or a need for connection and control. That does not remove the limit, but it changes how you can deliver it.",
    "",
    "## Concrete Scripts & Steps",
    "You could try: \"I see this is hard. I am going to help you through it without shouting.\"",
    "You could try: \"You really wish it were different. The limit is still here, and I will stay with you.\"",
    "",
    "1. Pause for one breath before responding.",
    "2. Name the feeling or resistance you see.",
    "3. Restate the limit in one calm sentence.",
    "4. Offer one small choice or connection point.",
    "",
    "## Encouraging Closure",
    "Repair still matters even after a rough moment. You do not need perfection here; a calmer next step is already useful.",
  ].join("\n");
}

export async function generateClarifyingQuestions(input: {
  message: string;
  child?: {
    name?: string | null;
    age?: number | null;
    personalityTraits?: string[];
  } | null;
}): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const defaultQuestions = [
    "## Clarifying Questions",
    "I want to give you guidance that fits the moment. A little more detail would help:",
    "",
    ...(input.child?.age ? [] : ["1. How old is your child?"]),
    ...(input.child?.age ? ["1. What was happening right before this started?", "2. What did you say or do, and how are you feeling about it now?"] : ["2. What was happening right before this started?", "3. What did you say or do, and how are you feeling about it now?"]),
  ];

  if (!apiKey) {
    return defaultQuestions.join("\n");
  }

  try {
    const client = new OpenAI({ apiKey });
    const childContext = input.child?.age
      ? `Child age: ${input.child.age} years old${input.child.name ? `, named ${input.child.name}` : ""}`
      : "Child age: Not yet provided";

    const response = await client.responses.create({
      model,
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: "You are a helpful parenting advisor. Generate 2-3 specific, situation-relevant clarifying questions based on what the parent described. The questions should help you give more targeted guidance. Do not ask for information already provided. Format as a numbered list without a header.",
            },
          ],
        },
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `${childContext}\n\nParent's situation: ${input.message}\n\nGenerate clarifying questions specific to this situation:`,
            },
          ],
        },
      ],
    });

    const questionsText = response.output_text?.trim();
    if (questionsText) {
      return ["## Clarifying Questions", "I want to give you guidance that fits the moment. A little more detail would help:", "", questionsText].join(
        "\n",
      );
    }

    return defaultQuestions.join("\n");
  } catch {
    return defaultQuestions.join("\n");
  }
}

export async function generateGuidance(input: GuidanceInput) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    return buildFallbackGuidance(input);
  }

  const client = new OpenAI({ apiKey });
  const history = input.history?.slice(-6) ?? [];
  const context = buildPromptContext({
    childName: input.child?.name,
    childAge: input.child?.age,
    childTraits: input.child?.personalityTraits,
    conversationContext: history
      .map((entry) => `${entry.role === "user" ? "Parent" : "TenderNest"}: ${entry.content}`)
      .join("\n\n"),
  });

  const response = await client.responses.create({
    model,
    input: [
      {
        role: "system",
        content: [{ type: "input_text", text: TENDERNEST_SYSTEM_PROMPT }],
      },
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: `${context ? `${context}\n\n` : ""}Parent message: ${input.message}`,
          },
        ],
      },
    ],
  });

  const output = response.output_text?.trim();

  return output || buildFallbackGuidance(input);
}