import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const CLIENT_WINDOW_MS = 15 * 60 * 1000;
const CLIENT_REQUEST_LIMIT = 3;
const DAILY_REQUEST_LIMIT = 100;
const clientRequests = new Map<string, { startedAt: number; count: number }>();
let dailyUsage = { date: "", count: 0 };

export interface MusicRecommendation {
  genre: string;
  songTitle: string;
  artist: string;
  youtubeSearchQuery: string;
}

export async function GET(request: Request) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured" },
      { status: 500 }
    );
  }

  const now = Date.now();
  const today = new Date(now).toISOString().slice(0, 10);
  if (dailyUsage.date !== today) {
    dailyUsage = { date: today, count: 0 };
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientId = forwardedFor?.split(",")[0]?.trim() || "unknown";
  const clientUsage = clientRequests.get(clientId);
  if (
    clientUsage &&
    now - clientUsage.startedAt < CLIENT_WINDOW_MS &&
    clientUsage.count >= CLIENT_REQUEST_LIMIT
  ) {
    const retryAfter = Math.ceil(
      (clientUsage.startedAt + CLIENT_WINDOW_MS - now) / 1000
    );
    return NextResponse.json(
      { error: "Too many music recommendations requested" },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  if (dailyUsage.count >= DAILY_REQUEST_LIMIT) {
    const nextDay =
      new Date(`${today}T00:00:00.000Z`).getTime() + 24 * 60 * 60 * 1000;
    const retryAfter = Math.ceil((nextDay - now) / 1000);
    return NextResponse.json(
      { error: "Daily music recommendation limit reached" },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  if (!clientUsage || now - clientUsage.startedAt >= CLIENT_WINDOW_MS) {
    if (clientRequests.size >= 10_000) {
      const oldestClient = clientRequests.keys().next().value;
      if (oldestClient) clientRequests.delete(oldestClient);
    }
    clientRequests.set(clientId, { startedAt: now, count: 1 });
  } else {
    clientUsage.count += 1;
  }
  dailyUsage.count += 1;

  try {
    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    });

    const prompt = `You are a music recommendation system. Generate a random music recommendation for someone who just finished a Pomodoro focus session and deserves a reward.

Please respond in JSON format with the following structure:
{
  "genre": "a music genre (e.g., lo-fi, indie pop, jazz, classical, electronic, ambient, rock, pop, etc.)",
  "songTitle": "the song title",
  "artist": "the artist name",
  "explanation": "a brief explanation of why this song is recommended"
}

Make sure to vary genres and songs each time. Focus on uplifting, relaxing, or enjoyable music appropriate for a break/reward.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse Gemini response");
    }

    const parsed = JSON.parse(jsonMatch[0]);

    const recommendation: MusicRecommendation = {
      genre: parsed.genre,
      songTitle: parsed.songTitle,
      artist: parsed.artist,
      youtubeSearchQuery: `${parsed.songTitle} ${parsed.artist}`,
    };

    return NextResponse.json(recommendation);
  } catch (error) {
    console.error("Error generating music recommendation:", error);
    return NextResponse.json(
      { error: "Failed to generate music recommendation" },
      { status: 500 }
    );
  }
}
