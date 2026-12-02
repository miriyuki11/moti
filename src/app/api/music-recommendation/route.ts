import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export interface MusicRecommendation {
  genre: string;
  songTitle: string;
  artist: string;
  youtubeSearchQuery: string;
}

export async function GET() {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured" },
      { status: 500 }
    );
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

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
