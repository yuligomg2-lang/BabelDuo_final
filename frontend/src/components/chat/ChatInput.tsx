import { Loader2, Mic, SendHorizontal, Square } from "lucide-react";
import type React from "react";

interface ChatInputProps {
  inputText: string;
  setInputText: (value: string) => void;
  handleSendMessage: (e: React.FormEvent) => void;
  loadingAction: boolean;
  onTyping: () => void;
  onStopTyping: () => void;
  isOnline: boolean;
  isRecording: boolean;
  recordDuration: number;
  startRecording: () => void;
  stopRecording: () => void;
  formatDuration: (seconds: number) => string;
}

const ChatInput: React.FC<ChatInputProps> = ({
  inputText,
  setInputText,
  handleSendMessage,
  loadingAction,
  onTyping,
  onStopTyping,
  isOnline,
  isRecording,
  recordDuration,
  startRecording,
  stopRecording,
  formatDuration,
}) => {
  return (
    <div
      data-tour="chat-input-area"
      className="px-4 py-3 safe-area-bottom shrink-0"
    >
      {/* Aviso de conexión */}
      {!isOnline && (
        <div
          role="alert"
          className="mb-3 rounded-xl bg-red-50 border border-red-100 px-3 py-2.5 text-center text-xs font-medium text-red-600"
        >
          Sin conexión a Internet. Comprueba tu conexión antes de enviar
          mensajes.
        </div>
      )}

      {isRecording ? (
        /* Indicador de grabación */
        <div className="flex items-center justify-between bg-red-50 border border-red-100 px-3 py-2.5 rounded-2xl shadow-md">
          <div className="flex items-center gap-3 px-2 select-none">
            <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />

            <span className="text-[13px] font-semibold text-red-600">
              Grabando audio... {formatDuration(recordDuration)}
            </span>
          </div>

          <button
            type="button"
            onClick={stopRecording}
            aria-label="Detener grabación"
            title="Detener grabación"
            className="w-10 h-10 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors shadow-sm flex items-center justify-center"
          >
            <Square className="w-4 h-4 fill-current" />
          </button>
        </div>
      ) : (
        /* Barra de escritura flotante */
        <form
          onSubmit={(e) => {
            onStopTyping();
            handleSendMessage(e);
          }}
          className="flex items-center"
        >
          <div className="flex-1 min-w-0 flex items-center gap-2 h-[54px] bg-white border border-[#327A8C] rounded-full px-2 shadow-[0_3px_14px_rgba(50,122,140,0.20)]">
            {/* Micrófono: extremo izquierdo */}
            <button
              data-tour="chat-audio"
              type="button"
              onClick={startRecording}
              title="Grabar mensaje de voz"
              aria-label="Grabar mensaje de voz"
              className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full bg-[#EAF1F3] text-[#64748B] hover:bg-[#DCE9ED] hover:text-[#245B70] transition-colors"
            >
              <Mic className="w-[19px] h-[19px]" strokeWidth={2} />
            </button>

            {/* Campo de escritura y contador */}
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <input
                data-tour="chat-message-input"
                type="text"
                value={inputText}
                onChange={(e) => {
                  const value = e.target.value;

                  setInputText(value);

                  if (value.trim()) {
                    onTyping();
                  } else {
                    onStopTyping();
                  }
                }}
                className="w-full bg-transparent text-[13px] outline-none text-[#174A5B] placeholder-[#94A3B8] disabled:opacity-50"
                placeholder="Escribe un mensaje..."
                maxLength={1000}
                disabled={loadingAction}
              />

              {/* <span className="text-[9px] text-[#94A3B8] tabular-nums select-none">
                {inputText.length}/1000
              </span> */}
            </div>

            {/* Enviar: extremo derecho */}
            <button
              data-tour="chat-send"
              type="submit"
              aria-label="Enviar mensaje"
              title="Enviar mensaje"
              disabled={!inputText.trim() || loadingAction}
              className="w-10 h-10 shrink-0 bg-[#245B70] text-white rounded-full hover:bg-[#174A5B] transition-all disabled:opacity-40 disabled:hover:bg-[#245B70] shadow-sm flex items-center justify-center"
            >
              {loadingAction ? (
                <Loader2 className="w-[19px] h-[19px] animate-spin" />
              ) : (
                <SendHorizontal
                  className="w-[19px] h-[19px]"
                  strokeWidth={2.2}
                />
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ChatInput;
