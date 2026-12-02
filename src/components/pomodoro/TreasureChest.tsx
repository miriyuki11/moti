"use client";

import { useEffect, useRef, useState } from "react";
import {
  getRandomMusicRecommendation,
  getYoutubeSearchUrl,
  type MusicRecommendation,
} from "@/lib/geminiMusic";
import styles from "./TreasureChest.module.css";

interface TreasureChestProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TreasureChest({ isOpen, onClose }: TreasureChestProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [musicRecommendation, setMusicRecommendation] =
    useState<MusicRecommendation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [isOpen]);

  const handleOpenChest = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const recommendation = await getRandomMusicRecommendation();
      setMusicRecommendation(recommendation);
      setYoutubeUrl(getYoutubeSearchUrl(recommendation.youtubeSearchQuery));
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
    <dialog
      ref={dialogRef}
      className={styles.overlay}
      aria-labelledby="treasure-title"
      onClose={onClose}
    >
      <div className={styles.chestContainer}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={() => dialogRef.current?.close()}
          aria-label="Close treasure chest"
        >
          ✕
        </button>

        {!musicRecommendation ? (
          <div className={styles.chestPrompt}>
            <h2 className={styles.title} id="treasure-title">
              🎁 宝箱をオープン！
            </h2>
            <p className={styles.description}>
              素晴らしいセッションの完了です！<br />
              宝箱を開けて、Geminiがおすすめする曲を聴きましょう。
            </p>
            <button
              type="button"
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
            <h2 className={styles.title} id="treasure-title">
              🎵 おすすめの曲
            </h2>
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
                <a
                  className={styles.youtubeLink}
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  YouTubeでこの曲を探す
                </a>
              </div>
            )}

            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}

            <div className={styles.buttonGroup}>
              <button
                type="button"
                className={styles.anotherButton}
                onClick={handleOpenChest}
                disabled={isLoading}
              >
                {isLoading ? "探索中..." : "別の曲を探す"}
              </button>
              <button
                type="button"
                className={styles.closeButton2}
                onClick={() => dialogRef.current?.close()}
              >
                閉じる
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
