import { createServerFn } from "@tanstack/react-start";
import { cleanGeminiKey, geminiText } from "./gemini";

const cap = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

const system =
  'Write a daily engineering log from the facts and the student\'s own words. Do not invent tasks, hours, or results. If they skipped or did nothing, say that plainly. No emoji, no buzzwords, no bullet list. Reply with JSON only: {"line":"one concrete sentence","note":"three or four plain sentences a hiring manager could read"}.';

/** One button press. Turns rough answers into a short log. Does not invent work. */
export const writeLog = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!input || typeof input !== "object") throw new Error("Missing answers");
    const raw = input as { did?: unknown; stuck?: unknown; next?: unknown; facts?: unknown };
    const did = cap(raw.did, 400);
    const stuck = cap(raw.stuck, 400);
    const next = cap(raw.next, 400);
    const facts = cap(raw.facts, 800);
    if (!did && !stuck && !next && !facts) throw new Error("Say one thing first.");
    return { did, stuck, next, facts };
  })
  .handler(async ({ data }) => {
    const user = `What they did: ${data.did || "—"}\nWhat stuck: ${data.stuck || "—"}\nTomorrow: ${data.next || "—"}\n\nKnown from the app:\n${data.facts || "—"}`;
    const gemini = cleanGeminiKey(process.env.GEMINI_API_KEY);
    try {
      const text = gemini
        ? await geminiText(gemini, system, user, 400).then((res) => (res.ok ? res.text : Promise.reject(new Error(res.error))))
        : await grokText(system, user, 220);
      const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
      const parsed = JSON.parse(json) as { line?: string; note?: string };
      const line = (parsed.line ?? "").trim().slice(0, 240);
      const note = (parsed.note ?? "").trim().slice(0, 900);
      if (!line || !note) return { ok: false as const, error: "That came back empty. Try again." };
      return { ok: true as const, line, note };
    } catch (err) {
      const message = err instanceof Error && /Gemini|Grok|GEMINI_API_KEY/.test(err.message) ? err.message : "";
      return { ok: false as const, error: message || "Could not write that." };
    }
  });

async function grokText(systemPrompt: string, user: string, maxTokens: number) {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) throw new Error("Set GEMINI_API_KEY on the server.");
  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: "grok-4.5",
      max_tokens: maxTokens,
      temperature: 0.2,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok) throw new Error("Grok could not write that.");
  const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return body.choices?.[0]?.message?.content ?? "";
}
