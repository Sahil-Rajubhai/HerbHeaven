import { Button } from "@/components/ui/button";
import { AudioLines, Pause, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AudioDetails({ audioSrc }) {
  const { t } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    // If the source changes (e.g., language switch), reset playback state.
    audioElement.pause();
    audioElement.currentTime = 0;
    setIsPlaying(false);

    const handleEnd = () => {
      setIsPlaying(false);
    };

    audioElement.addEventListener("ended", handleEnd);

    return () => {
      audioElement.removeEventListener("ended", handleEnd);
    };
  }, [audioSrc]);

  const handlePlayPause = () => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    if (isPlaying) {
      audioElement.pause();
    } else {
      audioElement.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="w-full sm:w-[400px] h-12 glassmorphism border-none rounded-lg flex justify-center items-center">
      <h1 className="text-white flex items-center mr-3 font-medium text-sm">
        <AudioLines className="h-5 w-5 mr-2" /> {t("plantKnowledgeOnPlay")}
      </h1>
      <Badge
        onClick={handlePlayPause}
        className="glassmorphism text-white text-sm p-[9px] hover:text-black hover:bg-white cursor-pointer rounded-full"
        variant="secondary"
      >
        {isPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4" />
        )}
      </Badge>
      <audio ref={audioRef} src={audioSrc} />
    </div>
  );
}

