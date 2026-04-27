export type AssistantSection = {
  heading: string;
  body: string;
};

export function parseAssistantSections(markdown: string): AssistantSection[] {
  const lines = markdown.split("\n");
  const sections: AssistantSection[] = [];
  let current: AssistantSection | null = null;

  for (const line of lines) {
    if (line.startsWith("## ")) {
      if (current) {
        sections.push({ ...current, body: current.body.trim() });
      }

      current = {
        heading: line.replace(/^##\s+/, "").trim(),
        body: "",
      };

      continue;
    }

    if (!current) {
      current = { heading: "Response", body: "" };
    }

    current.body += `${line}\n`;
  }

  if (current) {
    sections.push({ ...current, body: current.body.trim() });
  }

  return sections.filter((section) => section.body || section.heading);
}