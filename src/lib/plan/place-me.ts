import { createServerFn } from "@tanstack/react-start";
import { cleanGeminiKey, geminiText } from "./gemini";
import { rankSteps, stepById } from "./path";

const system =
  'Place the student on exactly one step. Reply with JSON only: {"id":"<id from the list>","because":"one short sentence"}. Copy the id. Do not invent one. If they say a certificate is finished, prefer the first later step in the list.';

/** One user-initiated call. Picks among local matches. Never invents a day. */
export const askPlace = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") throw new Error("Missing note");
    const raw = input as { note?: unknown };
    if (typeof raw.note !== "string") throw new Error("Missing note");
    const note = raw.note.trim();
    if (note.length < 3 || note.length > 500) throw new Error("Write a short note, under 500 characters.");
    return { note };
  })
  .handler(async ({ data }) => {
    const local = rankSteps(data.note).slice(0, 8);
    if (local.length === 0) {
      return { ok: false as const, error: "Nothing in the plan matches that. Name a lecture, a gate, or a certificate." };
    }
    const catalog = local.map((row) => `${row.step.id} | ${row.step.date} | ${row.step.title}`).join("\n");
    const user = `Note: ${data.note}\n\nSteps:\n${catalog}`;
    const gemini = cleanGeminiKey(process.env.GEMINI_API_KEY);
    try {
      const text = gemini
        ? await geminiText(gemini, system, user, 200).then((res) => (res.ok ? res.text : Promise.reject(new Error(res.error))))
        : await grokText(user);
      const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
      const parsed = JSON.parse(json) as { id?: string; because?: string };
      if (!parsed.id || !local.some((row) => row.step.id === parsed.id) || !stepById(parsed.id)) {
        return { ok: false as const, error: "That did not pick a real day. Use a match below." };
      }
      return { ok: true as const, id: parsed.id, because: (parsed.because ?? "").slice(0, 240) };
    } catch (err) {
      const message = err instanceof Error && /Gemini|Grok|GEMINI_API_KEY/.test(err.message) ? err.message : "";
      return { ok: false as const, error: message || "Could not place that. Pick a match below." };
    }
  });

async function grokText(user: string) {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) throw new Error("Set GEMINI_API_KEY on the server.");
  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: "grok-4.5",
      max_tokens: 120,
      temperature: 0,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok) throw new Error("Grok could not answer. Pick a match below.");
  const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return body.choices?.[0]?.message?.content ?? "";
}
