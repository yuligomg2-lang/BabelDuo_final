import {
  Check,
  ChevronDown,
  Copy,
  Languages,
  Loader2,
  LogOut,
  Palette,
  Ticket,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type React from "react";
import { LANGUAGES, type Room, type UserProfile } from "../../types";

interface RoomDetailsProps {
  isOpen: boolean;
  room: Room;
  user: UserProfile;
  roomMembers: UserProfile[];
  isOwner: boolean;
  themeMode: "classic" | "modern";
  setThemeMode: React.Dispatch<React.SetStateAction<"classic" | "modern">>;
  isUpdatingLang: boolean;
  handleUpdateUserLanguage: (newCode: string) => void;
  copiedCodeFeedback: boolean;
  setCopiedCodeFeedback: React.Dispatch<React.SetStateAction<boolean>>;
  loadingAction: boolean;
  handleDeleteRoom: () => void;
  handleLeaveRoom: () => void;
  onClose: () => void;
}

const RoomDetails: React.FC<RoomDetailsProps> = ({
  isOpen,
  room,
  user,
  roomMembers,
  isOwner,
  themeMode,
  setThemeMode,
  isUpdatingLang,
  handleUpdateUserLanguage,
  copiedCodeFeedback,
  setCopiedCodeFeedback,
  loadingAction,
  handleDeleteRoom,
  handleLeaveRoom,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      data-tour="room-details"
      className="hidden md:flex w-[320px] lg:w-[345px] border-l border-[#DCE7EB] bg-white flex-col h-full overflow-y-auto shrink-0 animate-in slide-in-from-right-10 duration-200"
    >
      {/* Encabezado */}
      <div className="px-5 py-5 bg-[#F5F9FA] border-b border-[#E5EEF1] flex items-center justify-between shrink-0">
        <span className="text-[14px] font-semibold text-[#174A5B]">
          Información de la sala
        </span>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar información de la sala"
          title="Cerrar"
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#245B70] hover:bg-[#EAF1F3] transition-colors"
        >
          <X className="w-[17px] h-[17px]" />
        </button>
      </div>

      <div className="p-5 flex flex-col gap-6">
        {/* Apariencia del chat */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 pl-1">
            <Palette className="w-4 h-4 text-[#245B70]" />
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
              Apariencia
            </span>
          </div>

          <div className="flex items-center justify-between p-4 bg-[#F5F9FA] border border-[#E5EEF1] rounded-2xl">
            <div className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-[#174A5B]">
                Fondo clásico
              </span>

              <span className="text-[11px] text-[#64748B]">
                Fondo estilo WhatsApp
              </span>
            </div>

            <button
              data-tour="room-theme"
              type="button"
              onClick={() =>
                setThemeMode((prev) =>
                  prev === "classic" ? "modern" : "classic",
                )
              }
              aria-label="Cambiar apariencia del chat"
              aria-pressed={themeMode === "classic"}
              className={`w-12 h-7 rounded-full p-1 transition-colors duration-200 relative shrink-0 ${
                themeMode === "classic" ? "bg-[#245B70]" : "bg-[#CBD5E1]"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform duration-200 ${
                  themeMode === "classic" ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Idioma de traducción */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 pl-1">
            <Languages className="w-4 h-4 text-[#245B70]" />
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
              Idioma de traducción
            </span>
          </div>

          <div className="relative">
            <select
              data-tour="room-language"
              value={user.language}
              onChange={(e) => handleUpdateUserLanguage(e.target.value)}
              disabled={isUpdatingLang}
              className="w-full appearance-none bg-white border border-[#DCE7EB] text-[#174A5B] text-[13px] rounded-xl px-4 pr-10 py-3.5 h-[50px] outline-none focus:ring-2 focus:ring-[#245B70]/15 focus:border-[#245B70] font-medium cursor-pointer transition-colors disabled:opacity-60"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} ({lang.code.toUpperCase()})
                </option>
              ))}
            </select>

            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
              {isUpdatingLang ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#245B70]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              )}
            </div>
          </div>
        </div>

        {/* Participantes */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 pl-1">
            <Users className="w-4 h-4 text-[#245B70]" />
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
              Participantes ({roomMembers.length})
            </span>
          </div>

          <div
            data-tour="room-members"
            className="bg-white border border-[#E5EEF1] rounded-2xl p-2"
          >
            {roomMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-3 py-3 px-2 rounded-xl hover:bg-[#F5F9FA] transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-[#245B70] flex items-center justify-center text-white text-sm font-semibold shrink-0">
                  {member.displayName.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#174A5B] truncate">
                    {member.displayName}
                  </p>

                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    Idioma: {member.language.toUpperCase()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Código de invitación */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 pl-1">
            <Ticket className="w-4 h-4 text-[#245B70]" />
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
              Código de invitación
            </span>
          </div>

          <div className="flex flex-col gap-3">
            <div
              data-tour="room-code"
              className="bg-[#EAF1F3] border border-[#DCE7EB] rounded-xl p-4 text-center select-all font-mono font-bold text-sm tracking-[0.2em] text-[#174A5B]"
            >
              {room.inviteCode || room.id}
            </div>

            <button
              data-tour="room-copy-code"
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(room.inviteCode || room.id);
                setCopiedCodeFeedback(true);
                setTimeout(() => setCopiedCodeFeedback(false), 2000);
              }}
              className={`w-full py-3 px-4 border rounded-xl font-semibold text-[13px] transition-all flex items-center justify-center gap-2 ${
                copiedCodeFeedback
                  ? "bg-[#E8F3EE] text-[#287451] border-[#CDE5D8]"
                  : "bg-white border-[#DCE7EB] text-[#245B70] hover:bg-[#F5F9FA]"
              }`}
            >
              {copiedCodeFeedback ? (
                <Check className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}

              {copiedCodeFeedback ? "Código copiado" : "Copiar código"}
            </button>
          </div>
        </div>

        {/* Separador */}
        <div className="w-full h-px bg-[#E5EEF1]" />

        {/* Administración de la sala */}
        <div className="flex flex-col gap-3">
          <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wide pl-1">
            Administración de la sala
          </span>

          <div className="flex flex-col gap-3">
            {isOwner ? (
              <button
                data-tour="room-delete"
                type="button"
                onClick={handleDeleteRoom}
                disabled={loadingAction}
                className="w-full py-3 px-4 border border-red-100 hover:bg-red-50 text-red-600 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {loadingAction ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Eliminar sala
              </button>
            ) : (
              <button
                data-tour="room-leave"
                type="button"
                onClick={handleLeaveRoom}
                disabled={loadingAction}
                className="w-full py-3 px-4 border border-red-100 hover:bg-red-50 text-red-600 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {loadingAction ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4" />
                )}
                Salir de la sala
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomDetails;
