import { createHash } from "node:crypto";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

const VOICE_COOKIE_NAME = "athena_voice";
const MODEL_ID = "eleven_turbo_v2";
const CACHE_BUCKET = "tts-cache";

/** SHA-256 hex of every input that affects the output audio, used as the
 *  cache object's filename. */
function cacheKey(text: string, voiceId: string): string {
  const canonical = JSON.stringify({ text, voice_id: voiceId, model_id: MODEL_ID });
  return createHash("sha256").update(canonical).digest("hex");
}

/** Looks up a cached rendering in Supabase Storage. Confirms the object
 *  actually exists with a 1-byte Range GET (getPublicUrl alone doesn't
 *  check existence). Any failure here is non-fatal — the caller falls
 *  through to a live ElevenLabs call. */
async function cachedPublicUrl(hash: string): Promise<string | null> {
  try {
    const { data } = supabaseAdmin.storage.from(CACHE_BUCKET).getPublicUrl(`${hash}.mp3`);
    const probe = await fetch(data.publicUrl, { headers: { Range: "bytes=0-0" } });
    await probe.arrayBuffer();
    return probe.ok ? data.publicUrl : null;
  } catch {
    return null;
  }
}

/** Fire-and-forget cache write — the caller doesn't wait on this, so a
 *  slow or failing upload never delays the user's audio response. */
async function writeCache(hash: string, audio: ArrayBuffer): Promise<void> {
  try {
    const { error } = await supabaseAdmin.storage
      .from(CACHE_BUCKET)
      .upload(`${hash}.mp3`, new Uint8Array(audio), {
        contentType: "audio/mpeg",
        upsert: true,
        cacheControl: "31536000, public, immutable",
      });
    if (error) console.error("TTS cache upload failed:", error.message);
  } catch (err) {
    console.error("TTS cache upload failed:", err);
  }
}

/** Pulls the user's chosen voice from the request cookie (set by
 *  TutorCharacterProvider). Returns null when absent so the caller can
 *  fall through to the env default. */
function readVoiceCookie(req: Request): string | null {
  const header = req.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === VOICE_COOKIE_NAME) {
      try {
        return decodeURIComponent(rest.join("=")) || null;
      } catch {
        return null;
      }
    }
  }
  return null;
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  const envVoiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey || !envVoiceId) {
    return NextResponse.json(
      { error: "ElevenLabs not configured" },
      { status: 500 }
    );
  }

  try {
    const body = (await req.json()) as { text: string; voiceId?: string };
    const text = body.text;
    if (!text) {
      return NextResponse.json(
        { error: "No text provided" },
        { status: 400 }
      );
    }

    // Resolution order: per-call override (body.voiceId) → user's chosen
    // voice (athena_voice cookie set by TutorCharacterProvider) → env
    // default. Only accepts alphanumeric ids (ElevenLabs format) to keep
    // untrusted input out of the upstream URL.
    const cookieVoiceId = readVoiceCookie(req);
    const candidate = body.voiceId ?? cookieVoiceId ?? envVoiceId;
    const voiceId = /^[A-Za-z0-9]{8,64}$/.test(candidate) ? candidate : envVoiceId;

    // Cache lookup — same text+voice combo (e.g. repeated lesson narration)
    // skips the ElevenLabs call entirely. Best-effort: any lookup failure
    // (bucket missing, storage down, etc.) just falls through to the live
    // call below, so this can never break narration.
    const hash = cacheKey(text, voiceId);
    const cachedUrl = await cachedPublicUrl(hash);
    if (cachedUrl) {
      return NextResponse.redirect(cachedUrl, 302);
    }

    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          model_id: MODEL_ID,
        }),
      }
    );

    if (!res.ok) {
      const body = await res.text();
      console.error(`ElevenLabs TTS error ${res.status}:`, body);
      return NextResponse.json(
        { error: "Text-to-speech failed", detail: body },
        { status: 503 }
      );
    }

    const audioBuffer = await res.arrayBuffer();
    // Save for next time; don't block this response on the upload.
    void writeCache(hash, audioBuffer);
    return new NextResponse(audioBuffer, {
      headers: { "Content-Type": "audio/mpeg" },
    });
  } catch (err) {
    console.error("TTS route error:", err);
    return NextResponse.json(
      { error: "Text-to-speech failed" },
      { status: 503 }
    );
  }
}
