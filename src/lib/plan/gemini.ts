/** A key the student pasted. Used once per button press, never stored on the server. */

export function cleanGeminiKey(value: unknown) {
  if (typeof value !== "string") return "";
  const key = value.trim();
  if (key.length < 20 || key.length > 200) return "";
  if (!/^[\w-]+$/.test(key)) return "";
  return key;
}

export async function geminiText(key: string, system: string, user: string, maxTokens: number) {
  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: maxTokens, responseMimeType: "application/json" },
      }),
    },
  );
  if (res.status === 429) return { ok: false as const, error: "Gemini is rate-limited. Wait a minute and press it again." };
  if (res.status === 400 || res.status === 401 || res.status === 403) {
    return { ok: false as const, error: "Gemini refused that key. Check it, and leave it unrestricted." };
  }
  if (!res.ok) return { ok: false as const, error: "Gemini could not answer." };
  const body = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = body.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
  if (!text) return { ok: false as const, error: "Gemini sent nothing usable." };
  return { ok: true as const, text };
}
