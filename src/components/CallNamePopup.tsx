import React, { useState } from "react";
import { motion } from "framer-motion";
import callYouBubble from "../assets/call-you-bubble.png"; // Import the speech bubble image
import rocketBackground from "../assets/rocket.png"; // Import the rocket image
// Removed import arrow from '../assets/arrow.png';

interface CallNamePopupProps {
  onSaveName: (name: string) => void;
}

const CallNamePopup: React.FC<CallNamePopupProps> = ({ onSaveName }) => {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSaveName(name.trim());
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center p-4 z-50"
    >
      <img
        src={rocketBackground}
        alt="Background Rocket"
        className="absolute top-4 right-4 w-48"
      />

      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -50, opacity: 0 }}
        className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full relative"
      >
        <img
          src={callYouBubble}
          alt="What should I call you?"
          className="w-64 mx-auto mb-4"
        />
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter your preferred name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <button
            type="submit"
            className="w-full bg-blue-500 text-white font-semibold py-2 rounded-md hover:bg-blue-600 transition-colors"
          >
            Continue
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default CallNamePopup;
