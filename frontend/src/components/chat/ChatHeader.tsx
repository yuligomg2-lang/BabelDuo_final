import {
  ChevronDown,
  ChevronLeft,
  Info,
  Loader2,
  LogOut,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import type React from "react";
import type { Room, OnlineUser } from "../../types";
import { useState } from "react";

interface ChatHeaderProps {
  room: Room;
  isOwner: boolean;
  isSidebarOpen: boolean;
  loadingAction: boolean;
  onBack: () => void;
  onShare: () => void;
  onToggleSidebar: () => void;
  onDeleteRoom: () => void;
  onLeaveRoom: () => void;
  onlineUsers: OnlineUser[];
}

const ChatHeader: React.FC<ChatHeaderProps> = ({
  room,
  onlineUsers,
  isOwner,
  isSidebarOpen,
  loadingAction,
  onBack,
  onShare,
  onToggleSidebar,
  onDeleteRoom,
  onLeaveRoom,
}) => {
  const [showOnlineUsers, setShowOnlineUsers] = useState(false);

  return (
    <div className="px-4 py-4 bg-[#F5F9FA] border-b border-[#DCE7EB] flex items-center justify-between pointer-events-auto select-none shrink-0">
      {/* Información de la sala */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Botón para regresar */}
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver a las salas"
          title="Volver a las salas"
          className="p-2 -ml-1 text-[#64748B] hover:text-[#245B70] hover:bg-[#EAF1F3] rounded-full outline-none transition-colors shrink-0"
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={2.2} />
        </button>

        {/* Avatar de la sala */}
        <div className="w-10 h-10 rounded-full bg-[#245B70] flex items-center justify-center font-semibold text-white text-xs shrink-0 select-none shadow-sm">
          {room.name ? room.name.slice(0, 2).toUpperCase() : "BD"}
        </div>

        {/* Nombre y usuarios conectados */}
        <div className="min-w-0">
          <h2
            data-tour="chat-room-name"
            className="font-semibold text-[#174A5B] leading-tight text-[15px] flex items-center gap-2 truncate"
          >
            <span className="truncate">{room.name}</span>

            {isOwner && (
              <Sparkles
                className="w-3.5 h-3.5 text-[#327A8C] shrink-0"
                strokeWidth={2}
              />
            )}
          </h2>

          {/* Usuarios conectados */}
          <div className="relative">
            <button
              data-tour="chat-online-users"
              type="button"
              onClick={() => setShowOnlineUsers((previous) => !previous)}
              aria-expanded={showOnlineUsers}
              className="flex items-center gap-1.5 text-xs text-green-700 font-semibold hover:text-green-800 transition-colors mt-1"
            >
              <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse" />
              {onlineUsers.length} en línea
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  showOnlineUsers ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Lista de usuarios conectados */}
            {showOnlineUsers && (
              <div className="absolute left-0 top-full mt-3 w-60 bg-white rounded-2xl shadow-xl border border-[#E5EEF1] z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E5EEF1] bg-[#F5F9FA]">
                  <p className="text-[13px] font-semibold text-[#174A5B]">
                    Personas conectadas
                  </p>

                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    {onlineUsers.length} participantes en línea
                  </p>
                </div>

                {onlineUsers.length > 0 ? (
                  <div className="max-h-52 overflow-y-auto p-2">
                    {onlineUsers.map((onlineUser) => (
                      <div
                        key={onlineUser.userId}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F5F9FA] transition-colors"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#2F9D8F] shrink-0" />

                        <span className="text-xs text-[#174A5B] font-medium truncate">
                          {onlineUser.userName}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="px-4 py-4 text-xs text-[#64748B]">
                    No hay personas conectadas.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Acciones del encabezado */}
      <div className="flex items-center gap-1.5 pl-2 shrink-0">
        {/* Compartir sala */}
        <button
          data-tour="chat-share"
          type="button"
          title="Compartir sala (Código de invitación)"
          aria-label="Compartir sala"
          onClick={onShare}
          className="p-2 text-[#245B70] hover:bg-[#EAF1F3] hover:text-[#174A5B] rounded-xl transition-all"
        >
          <Share2 className="w-[18px] h-[18px]" strokeWidth={2} />
        </button>

        {/* Eliminar o salir de la sala */}
        {isOwner ? (
          <button
            data-tour="chat-delete-room"
            type="button"
            title="Eliminar sala"
            aria-label="Eliminar sala"
            onClick={onDeleteRoom}
            disabled={loadingAction}
            className="p-2 text-[#64748B] hover:bg-red-50 hover:text-red-600 rounded-xl transition-all disabled:opacity-50"
          >
            {loadingAction ? (
              <Loader2 className="w-[18px] h-[18px] animate-spin" />
            ) : (
              <Trash2 className="w-[18px] h-[18px]" strokeWidth={2} />
            )}
          </button>
        ) : (
          <button
            data-tour="chat-room-action"
            type="button"
            title="Salir de la sala"
            aria-label="Salir de la sala"
            onClick={onLeaveRoom}
            disabled={loadingAction}
            className="p-2 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all disabled:opacity-50"
          >
            {loadingAction ? (
              <Loader2 className="w-[18px] h-[18px] animate-spin" />
            ) : (
              <LogOut className="w-[18px] h-[18px]" strokeWidth={2} />
            )}
          </button>
        )}

        <div className="w-px h-6 bg-[#DCE7EB] mx-1 hidden md:block" />

        {/* Panel lateral de información */}
        <button
          data-tour="chat-info"
          type="button"
          onClick={onToggleSidebar}
          title={
            isSidebarOpen ? "Ocultar panel lateral" : "Mostrar panel lateral"
          }
          aria-label={
            isSidebarOpen ? "Ocultar información" : "Mostrar información"
          }
          className={`p-2 rounded-xl transition-all hidden md:block ${
            isSidebarOpen
              ? "text-[#245B70] bg-[#EAF1F3]"
              : "text-[#64748B] hover:text-[#245B70] hover:bg-[#EAF1F3]"
          }`}
        >
          <Info className="w-[19px] h-[19px]" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
};

export default ChatHeader;
