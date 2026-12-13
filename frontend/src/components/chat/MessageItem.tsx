import type React from "react";
import type { Message, UserProfile } from "../../types";
import { motion } from "motion/react";
import { getFlag } from "../../helpers/roomHelpers";
import {
  Check,
  CheckCheck,
  Globe,
  Loader2,
  Mic,
  Play,
  Pause,
  Volume2,
  AlertCircle,
  Clock,
} from "lucide-react";
import { useRef, useState } from "react";

interface MessageItemProps {
  message: Message;
  user: UserProfile;
  roomMembers: UserProfile[];
  handleSpeak: (text: string, messageId: string) => void;
  getTranslation: (message: Message) => void;
  isTTSLoading: string | null;
  ttsReadyMap: Record<string, string>;
}

// Convierte los segundos en formato minutos:segundos
const formatAudioTime = (seconds: number) => {
  if (!Number.isFinite(seconds)) {
    return "0:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
};

// Colores para identificar visualmente a cada participante
const userColors = [
  "#1A9C78",
  "#D06A32",
  "#8E5BC2",
  "#2878B5",
  "#C04F75",
  "#9A8730",
  "#347E8C",
  "#B05D9E",
];

// Asigna un color estable según el identificador del usuario
const getSenderColor = (senderId: string) => {
  const id = String(senderId);

  let hash = 0;

  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % userColors.length;

  return userColors[index];
};

// Primera letra de cada palabra en mayúscula
const formatDisplayName = (name: string) => {
  return String(name || "")
    .toLocaleLowerCase("es")
    .replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase("es"));
};

const MessageItem: React.FC<MessageItemProps> = ({
  message,
  user,
  roomMembers,
  handleSpeak,
  getTranslation,
  isTTSLoading,
  ttsReadyMap,
}) => {
  const isMe = String(message.senderId) === String(user.id);

  const senderColor = getSenderColor(message.senderId);

  const senderLabel = isMe ? "Tú" : formatDisplayName(message.senderName);

  const [isTranslationVisible, setIsTranslationVisible] = useState(true);

  // Referencia y estados del reproductor de audio
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  const readers = (message.readBy ?? []).map((reader: any) =>
    String(
      typeof reader === "object" && reader !== null
        ? (reader._id ?? reader.id)
        : reader,
    ),
  );

  const otherMembers = (roomMembers ?? []).filter(
    (member) => String(member.id) !== String(message.senderId),
  );

  const isRead =
    isMe &&
    otherMembers.length > 0 &&
    otherMembers.every((member) => readers.includes(String(member.id)));

  // Obtiene la traducción correspondiente al idioma del usuario
  const translation = message.translations?.[user.language];

  const sourceLanguage = message.senderLanguage || "es";
  const targetLanguage = user.language || "es";

  const needsTranslation = sourceLanguage !== targetLanguage;

  // Reproduce o pausa el mensaje de voz
  const toggleAudioPlayback = async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
      } catch (error) {
        console.error("No se pudo reproducir el audio:", error);
        setIsAudioPlaying(false);
      }
    } else {
      audio.pause();
    }
  };

  // Actualiza el tiempo de reproducción
  const handleAudioTimeUpdate = () => {
    if (audioRef.current) {
      setAudioCurrentTime(audioRef.current.currentTime);
    }
  };

  // Obtiene la duración del audio
  const handleAudioLoaded = () => {
    if (audioRef.current) {
      setAudioDuration(audioRef.current.duration);
    }
  };

  // Reinicia el reproductor cuando termina la grabación
  const handleAudioEnded = () => {
    setIsAudioPlaying(false);
    setAudioCurrentTime(0);

    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  // Progreso de reproducción
  const audioProgress =
    audioDuration > 0
      ? Math.min((audioCurrentTime / audioDuration) * 100, 100)
      : 0;

  // Onda visual decorativa del reproductor
  const audioWaveform = [
    8, 14, 20, 12, 26, 17, 10, 23, 30, 16, 12, 25, 19, 9, 28, 17, 22, 12, 30,
    19, 10, 24, 15, 28, 12, 20, 31, 16, 9, 23, 18, 27,
  ];

  return (
    <motion.div
      data-testid="message-item"
      data-message-id={message.id || (message as any)._id}
      data-source-language={sourceLanguage}
      data-target-language={targetLanguage}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
    >
      {/* Burbuja principal del mensaje */}
      <div
        className={`px-3 py-2 rounded-xl text-gray-800 max-w-[85%] sm:max-w-[70%] shadow-[0_1px_0.5px_rgba(0,0,0,0.08)] relative ${
          isMe ? "bg-[#d9fdd3] rounded-tr-none" : "bg-white rounded-tl-none"
        }`}
        style={{ minWidth: "110px" }}
      >
        {/* Encabezado del mensaje */}
        <div className="flex items-center justify-between gap-6 mb-1 font-medium select-none">
          <span
            className="text-[13px] font-black tracking-normal"
            style={{ color: senderColor }}
          >
            {senderLabel}
          </span>

          <span className="text-sm shrink-0">
            {getFlag(message.senderLanguage || "es")}
          </span>
        </div>

        {/* Contenido principal del mensaje */}
        {(!message.audioData || message.isAudioTranscription) && (
          <p
            data-testid="original-message"
            className="text-[14px] font-medium leading-relaxed text-gray-800 pr-5 break-words"
          >
            {message.text}
          </p>
        )}

        {/* Reproductor personalizado de mensajes de voz */}
        {message.audioData && (
          <div
            className={`mt-2.5 min-w-[220px] max-w-full p-3 rounded-xl ${
              isMe ? "bg-white/70" : "bg-[#F5F9FA]"
            }`}
          >
            <audio
              ref={audioRef}
              src={message.audioData}
              preload="metadata"
              className="hidden"
              onLoadedMetadata={handleAudioLoaded}
              onTimeUpdate={handleAudioTimeUpdate}
              onPlay={() => setIsAudioPlaying(true)}
              onPause={() => setIsAudioPlaying(false)}
              onEnded={handleAudioEnded}
              onError={() => {
                console.error(
                  "No se pudo reproducir el audio:",
                  message.id || (message as any)._id,
                );
                setIsAudioPlaying(false);
              }}
            >
              Tu navegador no puede reproducir este audio.
            </audio>

            <div className="flex items-center gap-3">
              {/* Botón de reproducción */}
              <button
                type="button"
                onClick={toggleAudioPlayback}
                aria-label={
                  isAudioPlaying
                    ? "Pausar mensaje de voz"
                    : "Reproducir mensaje de voz"
                }
                className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full bg-[#245B70] text-white hover:bg-[#174A5B] transition-colors shadow-sm"
              >
                {isAudioPlaying ? (
                  <Pause size={17} fill="currentColor" />
                ) : (
                  <Play size={17} fill="currentColor" className="ml-0.5" />
                )}
              </button>

              {/* Onda de audio y duración */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] font-semibold text-[#54656F]">
                    Mensaje de voz
                  </span>

                  <span className="text-[10px] font-medium text-[#64748B] tabular-nums">
                    {formatAudioTime(audioCurrentTime)} /{" "}
                    {formatAudioTime(audioDuration)}
                  </span>
                </div>

                {/* Representación visual de la onda */}
                <div className="h-8 flex items-center justify-between gap-[2px] overflow-hidden">
                  {audioWaveform.map((height, index) => {
                    const isPlayed =
                      (index / audioWaveform.length) * 100 <= audioProgress;

                    return (
                      <div
                        key={index}
                        className={`flex-1 min-w-[2px] rounded-full transition-colors duration-150 ${
                          isPlayed ? "bg-[#245B70]" : "bg-[#A9BAC1]"
                        }`}
                        style={{ height: `${height}px` }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Icono de micrófono */}
              <Mic size={16} className="shrink-0 text-[#64748B]" />
            </div>
          </div>
        )}

        {/* Indicador de transcripción */}
        {message.isAudioTranscription && (
          <div className="mt-1 flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-wider text-gray-400 select-none">
            <Mic className="w-2.5 h-2.5 text-[#ff6000]" />
            Transcripción de voz
          </div>
        )}

        {/* Botón para escuchar el mensaje mediante síntesis de voz */}
        <div className="flex items-center gap-2 mt-2">
          <button
            type="button"
            onClick={() =>
              handleSpeak(message.text, message.id || (message as any)._id)
            }
            className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors border select-none ${
              ttsReadyMap[message.id || (message as any)._id]
                ? "bg-amber-500 hover:bg-amber-600 text-white border-amber-600/25"
                : "bg-gray-100/90 hover:bg-gray-200/90 text-gray-600 border-gray-200/50"
            }`}
          >
            {isTTSLoading === (message.id || (message as any)._id) ? (
              <Loader2 className="w-3 h-3 animate-spin text-gray-500" />
            ) : ttsReadyMap[message.id || (message as any)._id] ? (
              <Play className="w-3 h-3 fill-current text-white" />
            ) : (
              <Volume2 className="w-3 h-3 text-gray-500" />
            )}

            {ttsReadyMap[message.id || (message as any)._id]
              ? "Reproducir"
              : "Escuchar"}
          </button>
        </div>

        {/* Traducción del mensaje */}
        {translation && translation !== message.text && needsTranslation && (
          <div className="mt-2.5 pt-2.5 border-t border-gray-200/60 text-left">
            {isTranslationVisible ? (
              <>
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex items-center gap-1 text-[11px] uppercase font-extrabold text-[#ff6000]">
                    <Globe className="w-3 h-3" />
                    Traducción ({user.language})
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleSpeak(
                        translation,
                        (message.id || (message as any)._id) + "-tl",
                      )
                    }
                    className={`px-1.5 py-0.5 rounded text-[8px] font-bold tracking-wider flex items-center gap-1 transition-colors border select-none ${
                      ttsReadyMap[(message.id || (message as any)._id) + "-tl"]
                        ? "bg-amber-500 text-white border-amber-500/30"
                        : "bg-gray-155/80 hover:bg-gray-200/80 text-gray-500 border-gray-200"
                    }`}
                  >
                    {isTTSLoading ===
                    (message.id || (message as any)._id) + "-tl" ? (
                      <Loader2 className="w-2 h-2 animate-spin text-gray-450" />
                    ) : ttsReadyMap[
                        (message.id || (message as any)._id) + "-tl"
                      ] ? (
                      <Play className="w-2.5 h-2.5 fill-current" />
                    ) : (
                      <Volume2 className="w-2.5 h-2.5" />
                    )}

                    {ttsReadyMap[(message.id || (message as any)._id) + "-tl"]
                      ? "Reproducir"
                      : "Oír"}
                  </button>
                </div>

                <p
                  data-testid="translated-message"
                  data-target-language={targetLanguage}
                  className="text-[14px] italic text-gray-700 leading-relaxed pr-2 break-words font-medium"
                >
                  {translation}
                </p>

                <button
                  type="button"
                  onClick={() => setIsTranslationVisible(false)}
                  className="mt-2 text-[11px] text-gray-500 hover:text-[#0a3d70] hover:underline font-semibold"
                >
                  Ocultar traducción
                </button>
              </>
            ) : (
              <button
                data-testid="show-translation"
                type="button"
                onClick={() => setIsTranslationVisible(true)}
                className="text-[11px] text-[#0a3d70] hover:underline font-bold"
              >
                Mostrar traducción
              </button>
            )}
          </div>
        )}

        {/* Hora de envío y estado del mensaje */}
        <div className="text-[11px] text-gray-400 font-medium float-right mt-1 ml-4 select-none flex items-center gap-1">
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}

          {isMe && (
            <div className="flex items-center">
              {message.status === "pending" ? (
                <Clock className="w-3.5 h-3.5 text-gray-400" />
              ) : message.status === "error" ? (
                <AlertCircle className="w-3.5 h-3.5 text-red-500" />
              ) : message.status === "sent" ? (
                readers.length > 0 ? (
                  <CheckCheck
                    className={`w-3.5 h-3.5 ${
                      isRead ? "text-green-600" : "text-gray-400"
                    }`}
                  />
                ) : (
                  <Check className="w-3.5 h-3.5 text-gray-400" />
                )
              ) : readers.length > 0 ? (
                <CheckCheck
                  className={`w-3.5 h-3.5 ${
                    isRead ? "text-green-600" : "text-gray-400"
                  }`}
                />
              ) : (
                <Check className="w-3.5 h-3.5 text-gray-400" />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Acción para traducir el mensaje */}
      {!translation && needsTranslation && (
        <div className="mt-1 ml-2 text-[10px] text-gray-400 select-none">
          <button
            data-testid="translate-message"
            type="button"
            onClick={() => getTranslation(message)}
            className="text-[#0a3d70] hover:underline font-bold"
          >
            Traducir mensaje
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default MessageItem;
