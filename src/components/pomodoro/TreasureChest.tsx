"use client";

import { useState } from "react";
import { getRandomMusicRecommendation, getYoutubeEmbedUrl, type MusicRecommendation } from "@/lib/geminiMusic";
import styles from "./TreasureChest.module.css";

interface TreasureChestProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TreasureChest({ isOpen, onClose }: TreasureChestProps) {
  const [musicRecommendation, setMusicRecommendation] = useState<MusicRecommendation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState<string | null>(null);

  const handleOpenChest = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const recommendation = await getRandomMusicRecommendation();
      setMusicRecommendation(recommendation);
      setYoutubeUrl(getYoutubeEmbedUrl(recommendation.youtubeSearchQuery));
    } catch (err) {
      setError("Failed to get music recommendation. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.chestContainer}>
        <button
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Close treasure chest"
        >
          ✕
        </button>

        {!musicRecommendation ? (
          <div className={styles.chestPrompt}>
            <h2 className={styles.title}>🎁 宝箱をオープン！</h2>
            <p className={styles.description}>
              素晴らしいセッションの完了です！<br />
              宝箱を開けて、Geminiがおすすめする曲を聴きましょう。
            </p>
            <button
              className={styles.openButton}
              onClick={handleOpenChest}
              disabled={isLoading}
            >
              {isLoading ? "曲を探索中..." : "宝箱を開ける"}
            </button>
            {error && <p className={styles.error}>{error}</p>}
          </div>
        ) : (
          <div className={styles.musicContent}>
            <h2 className={styles.title}>🎵 おすすめの曲</h2>
            <div className={styles.musicInfo}>
              <p className={styles.genre}>
                <strong>ジャンル:</strong> {musicRecommendation.genre}
              </p>
              <p className={styles.song}>
                <strong>曲:</strong> {musicRecommendation.songTitle}
              </p>
              <p className={styles.artist}>
                <strong>アーティスト:</strong> {musicRecommendation.artist}
              </p>
            </div>

            {youtubeUrl && (
              <div className={styles.youtubeContainer}>
                <iframe
                  width="100%"
                  height="315"
                  src={youtubeUrl}
                  title="YouTube music player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            <div className={styles.buttonGroup}>
              <button
                className={styles.anotherButton}
                onClick={handleOpenChest}
                disabled={isLoading}
              >
                {isLoading ? "探索中..." : "別の曲を探す"}
              </button>
              <button className={styles.closeButton2} onClick={onClose}>
                閉じる
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
