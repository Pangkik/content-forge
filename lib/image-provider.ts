// Swappable image-generation interface. First adapter: Google Gemini image API
// (the Imagen/Veo family behind Google Flow). Swap providers by implementing
// ImageProvider and changing getImageProvider().

export interface ImageResult {
  ok: boolean;
  /** data URL (base64) on success */
  image?: string;
  error?: string;
}

export interface ImageProvider {
  name: string;
  generate(prompt: string): Promise<ImageResult>;
}

const GEMINI_IMAGE_MODEL = "gemini-2.5-flash-image";

class GeminiImageProvider implements ImageProvider {
  name = "Google Gemini";

  async generate(prompt: string): Promise<ImageResult> {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      return {
        ok: false,
        error: "GEMINI_API_KEY is not set. Get a key at aistudio.google.com and add it to .env.local.",
      };
    }
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_IMAGE_MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ["IMAGE"] },
        }),
        signal: AbortSignal.timeout(120_000),
      }
    );
    if (!res.ok) {
      const body = await res.text();
      return { ok: false, error: `Gemini API error ${res.status}: ${body.slice(0, 300)}` };
    }
    const data = await res.json();
    const parts: Array<{ inlineData?: { mimeType: string; data: string } }> =
      data?.candidates?.[0]?.content?.parts ?? [];
    const img = parts.find((p) => p.inlineData);
    if (!img?.inlineData) {
      return { ok: false, error: "The provider returned no image. Try rephrasing the description." };
    }
    return { ok: true, image: `data:${img.inlineData.mimeType};base64,${img.inlineData.data}` };
  }
}

export function getImageProvider(): ImageProvider {
  return new GeminiImageProvider();
}
