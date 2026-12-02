export interface MusicRecommendation {
  genre: string;
  songTitle: string;
  artist: string;
  youtubeSearchQuery: string;
}

export async function getRandomMusicRecommendation(): Promise<MusicRecommendation> {
  const response = await fetch("/api/music-recommendation");
  
  if (!response.ok) {
    throw new Error("Failed to get music recommendation");
  }

  return response.json();
}

export function getYoutubeEmbedUrl(searchQuery: string): string {
  const encodedQuery = encodeURIComponent(searchQuery);
  return `https://www.youtube.com/embed?listType=search&list=${encodedQuery}`;
}
