import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Phone,
  Settings,
  Mountain,
  Waves,
  Trees,
  Send,
  Bot,
  User as UserIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AgoraRTC, {
  IAgoraRTCClient,
  ICameraVideoTrack,
  IMicrophoneAudioTrack,
} from "agora-rtc-sdk-ng";
import axios from "axios";
import AvatarComponent from "./AvatarComponent";

// Agora.io configuration
const AGORA_APP_ID = import.meta.env.VITE_AGORA_APP_ID as string;
const AGORA_TOKEN = import.meta.env.VITE_AGORA_TOKEN as string;
const AGORA_CHANNEL = "main_channel";

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface VideoCallScreenProps {
  user: { displayName?: string; name: string };
  onLogout: () => void;
}

const VideoCallScreen: React.FC<VideoCallScreenProps> = ({
  user,
  onLogout,
}) => {
  const navigate = useNavigate();
  const localVideoRef = useRef<HTMLDivElement>(null); // Agora plays in div, not <video>

  // Call States
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isInCall, setIsInCall] = useState(false);

  // Agora States
  const [client, setClient] = useState<IAgoraRTCClient | null>(null);
  const [localAudioTrack, setLocalAudioTrack] =
    useState<IMicrophoneAudioTrack | null>(null);
  const [localVideoTrack, setLocalVideoTrack] =
    useState<ICameraVideoTrack | null>(null);

  // Chat States
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: `Hello ${
        user.displayName || user.name
      }! I'm your AI companion. How can I assist you?`,
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isPlayingAIResponse, setIsPlayingAIResponse] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // AI Avatar States
  const [currentAiText, setCurrentAiText] = useState<string>();
  const [currentAudioContent, setCurrentAudioContent] = useState<string>();

  const handleAvatarAudioEnded = useCallback(() => {
    setIsPlayingAIResponse(false);
    setIsTyping(false);
    setCurrentAudioContent(undefined);
  }, []);

  // Agora Initialization
  useEffect(() => {
    if (!AGORA_APP_ID || !AGORA_TOKEN) {
      console.error("Agora App ID or Token missing");
      return;
    }

    const initAgora = async () => {
      try {
        const agoraClient = AgoraRTC.createClient({
          mode: "rtc",
          codec: "vp8",
        });
        setClient(agoraClient);

        await agoraClient.join(AGORA_APP_ID, AGORA_CHANNEL, AGORA_TOKEN, null);

        const [micTrack, camTrack] =
          await AgoraRTC.createMicrophoneAndCameraTracks();

        setLocalAudioTrack(micTrack);
        setLocalVideoTrack(camTrack);

        // Play video inside container div
        if (localVideoRef.current) {
          camTrack.play(localVideoRef.current);
        }

        await agoraClient.publish([micTrack, camTrack]);

        setIsInCall(true);
      } catch (err) {
        console.error("Agora init error:", err);
        setIsInCall(false);
      }
    };

    initAgora();

    return () => {
      localAudioTrack?.close();
      localVideoTrack?.close();
      client?.leave();
    };
  }, []);

  // Scroll chat down
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isPlayingAIResponse) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputMessage,
      isUser: true,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsTyping(true);

    try {
      const response = await axios.post("/api/chat-with-avatar", {
        text: userMessage.text,
      });
      const { aiText, audioContent } = response.data;

      setCurrentAiText(aiText);
      setCurrentAudioContent(audioContent);
      setIsPlayingAIResponse(true);

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: aiText,
          isUser: false,
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      console.error("Chat API error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: "AI is unavailable right now.",
          isUser: false,
          timestamp: new Date(),
        },
      ]);
      setIsTyping(false);
      setIsPlayingAIResponse(false);
    }
  };

  const toggleMute = () => {
    if (localAudioTrack) {
      localAudioTrack.setEnabled(isMuted);
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (localVideoTrack) {
      localVideoTrack.setEnabled(!isVideoOn);
      setIsVideoOn(!isVideoOn);
    }
  };

  const endCall = async () => {
    localAudioTrack?.close();
    localVideoTrack?.close();
    await client?.leave();
    setIsInCall(false);
    onLogout();
    navigate("/login");
  };

  // UI — simplified just to test if video call works
  if (!isInCall) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
        <h2>Joining Agora Call...</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-900 text-white">
      {/* Local Video */}
      <div className="flex-1 flex justify-center items-center">
        <div
          ref={localVideoRef}
          className="w-[640px] h-[360px] bg-black rounded-lg"
        />
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-4 p-4">
        <button onClick={toggleMute} className="p-3 bg-gray-700 rounded-lg">
          {isMuted ? <MicOff /> : <Mic />}
        </button>
        <button onClick={toggleVideo} className="p-3 bg-gray-700 rounded-lg">
          {isVideoOn ? <Video /> : <VideoOff />}
        </button>
        <button onClick={endCall} className="p-3 bg-red-600 rounded-lg">
          <Phone />
        </button>
      </div>
    </div>
  );
};

export default VideoCallScreen;
