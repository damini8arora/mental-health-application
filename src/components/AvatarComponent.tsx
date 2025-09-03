import { useState, useEffect, useRef } from "react";
// Import the correct component from your installed package
import { AvatarCreator } from "@readyplayerme/react-avatar-creator";
// import { RpmAvatar } from "@readyplayerme/rpm-react-sdk"; // Removed or commented out as it's not directly exported

interface AvatarComponentProps {
  onAvatarCreated?: (url: string) => void;
  avatarUrl?: string | null; // Make avatarUrl optional, as it might be created internally
  audioContent?: string; // Base64 encoded audio
  onAudioPlaybackEnded?: () => void;
  onLoaded?: () => void; // Callback for when the avatar is loaded
}

const AvatarComponent = ({
  onAvatarCreated,
  avatarUrl: initialAvatarUrl,
  audioContent,
  onAudioPlaybackEnded,
  onLoaded,
}: AvatarComponentProps) => {
  const [currentAvatarUrl, setCurrentAvatarUrl] = useState<string | null>(
    initialAvatarUrl || null
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleAvatarExport = (url: string) => {
    // This is called when the user finishes creating the avatar.
    setCurrentAvatarUrl(url);
    if (onAvatarCreated) {
      onAvatarCreated(url);
    }
  };

  // Handle audio playback when audioContent changes
  useEffect(() => {
    if (audioContent && audioRef.current) {
      const audio = audioRef.current;
      audio.src = `data:audio/mp3;base64,${audioContent}`;
      audio.play();

      const handleEnded = () => {
        if (onAudioPlaybackEnded) {
          onAudioPlaybackEnded();
        }
        setCurrentAvatarUrl(null); // Reset audio content after playback
      };

      audio.addEventListener("ended", handleEnded);

      return () => {
        audio.removeEventListener("ended", handleEnded);
      };
    }
  }, [audioContent, onAudioPlaybackEnded]);

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <audio ref={audioRef} /> {/* Audio element for playback */}
      {currentAvatarUrl ? (
        <img
          src={currentAvatarUrl}
          alt="Ready Player Me Avatar"
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
          onLoad={() => {
            console.log("Avatar image loaded");
            if (onLoaded) onLoaded();
          }}
        />
      ) : (
        <AvatarCreator
          subdomain="demo" // Replace with your own Ready Player Me subdomain
          onAvatarExported={(event) => {
            const url = event.data.url;
            handleAvatarExport(url);
          }}
        />
      )}
    </div>
  );
};

export default AvatarComponent;
