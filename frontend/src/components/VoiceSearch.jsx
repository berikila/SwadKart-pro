import React, { useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";

const VoiceSearch = ({ setSearchTerm }) => {
  const [isListening, setIsListening] = useState(false);
  const { t } = useTranslation();

  const startListening = () => {
    // Check browser support
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      return toast.error(t("voice_not_supported"));
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-ET"; // English (Ethiopia) for better accent support
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      toast.success(t("voice_listening"));
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSearchTerm(transcript); // Send text back to Home component
      toast.success(t("voice_search_result", { text: transcript }));
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      console.error(event.error);
      toast.error(t("voice_not_catch"));
    };

    recognition.start();
  };

  return (
    <button
      onClick={startListening}
      className={`p-3 rounded-full transition-all duration-300 flex items-center justify-center ${
        isListening
          ? "bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.7)] animate-pulse scale-110"
          : "bg-gray-800 text-gray-400 hover:text-primary hover:bg-gray-700"
      }`}
      title={t("voice_search_title")}
    >
      {isListening ? <MicOff size={20} /> : <Mic size={20} />}
    </button>
  );
};

export default VoiceSearch;
