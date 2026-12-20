import type { Content } from "@/data/content";
export type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};

export async function sendMessageToAksh(messages: Message[], content: Content): Promise<string> {
  const { profile, projects, skillGroups, experiences, achievements } = content;
  // Try sending request to serverless backend endpoint
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.reply) return data.reply;
    }
  } catch {
    // Ignore serverless endpoint failure and check client-side fallback
  }

  // Offline / missing key fallback smart response generator
  const lastUserMsg = messages[messages.length - 1]?.content.toLowerCase() || "";

  const project = projects.find((p) => lastUserMsg.includes(p.title.toLowerCase()));
  if (project) return project.description;
  if (/skill|stack|python|react/.test(lastUserMsg))
    return (
      skillGroups
        .map((g) => g.category + ": " + g.items.map((i) => i.name).join(", "))
        .join("\n") || profile.summary
    );
  if (/award|hackathon/.test(lastUserMsg))
    return achievements.map((a) => a.title + " — " + a.award).join("\n") || profile.summary;
  if (/project/.test(lastUserMsg))
    return (
      projects.map((p) => p.title + " — " + (p.tagline || p.description)).join("\n") ||
      profile.summary
    );
  if (/experience|work|intern/.test(lastUserMsg))
    return (
      experiences.map((e) => e.role + " at " + e.company + " · " + e.period).join("\n") ||
      profile.summary
    );
  return [profile.availability, profile.email, profile.socials.linkedin].join(" · ");
}
