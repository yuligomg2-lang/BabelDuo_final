import type { Message, Room } from "../../types";

interface RoomCardProps {
  room: Room;
  selectedRoomId?: string;
  onSelectRoom: (room: Room) => void;
  lastMessage?: Message | null;
  unreadCount?: number;
}

const RoomCard: React.FC<RoomCardProps> = ({
  room,
  selectedRoomId,
  onSelectRoom,
  lastMessage,
  unreadCount = 0,
}) => {
  const roomId = room.id;
  const isActive = roomId === selectedRoomId;
  const initials = room.name ? room.name.slice(0, 2).toUpperCase() : "BD";

  const formatMessageTime = (date?: string | Date) => {
    if (!date) return "";

    const messageDate = new Date(date);

    if (Number.isNaN(messageDate.getTime())) {
      return "";
    }

    const now = new Date();

    const isToday =
      messageDate.getDate() === now.getDate() &&
      messageDate.getMonth() === now.getMonth() &&
      messageDate.getFullYear() === now.getFullYear();

    if (isToday) {
      return messageDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    return messageDate.toLocaleDateString([], {
      day: "2-digit",
      month: "2-digit",
    });
  };

  const getLastMessageText = () => {
    if (!lastMessage) {
      return "No hay mensajes todavía";
    }

    if (lastMessage.isAudioTranscription) {
      return `🎤 ${lastMessage.text}`;
    }

    return `${lastMessage.senderName}: ${lastMessage.text}`;
  };

  return (
    <button
      type="button"
      data-tour="room-card"
      key={roomId}
      onClick={() => onSelectRoom(room)}
      className={`w-full px-4 py-3 flex items-center gap-3 text-left transition-colors cursor-pointer group border-l-[3px] ${
        isActive
          ? "bg-[#245B70] border-[#174A5B]"
          : "bg-white hover:bg-[#F5F9FA] border-transparent"
      }`}
    >
      {/* Avatar de la sala */}
      <div
        className={`w-11 h-11 rounded-full flex items-center justify-center font-semibold text-sm shrink-0 border transition-transform duration-200 group-hover:scale-105 ${
          isActive
            ? "bg-white text-[#174A5B] border-white"
            : "bg-[#245B70] text-white border-[#245B70]"
        }`}
      >
        {initials}
      </div>

      {/* Información de la sala */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p
            className={`text-[14px] font-medium truncate leading-tight transition-colors ${
              isActive
                ? "text-white"
                : "text-[#334155] group-hover:text-[#245B70]"
            }`}
          >
            {room.name}
          </p>

          <div className="flex items-center gap-2 shrink-0">
            {lastMessage && (
              <span
                className={`text-[11px] whitespace-nowrap ${
                  isActive ? "text-white/80" : "text-[#94A3B8]"
                }`}
              >
                {formatMessageTime(lastMessage.createdAt)}
              </span>
            )}

            <span
              className={`text-[11px] font-medium whitespace-nowrap px-1.5 py-0.5 rounded-md ${
                isActive
                  ? "bg-[#174A5B] text-white"
                  : "bg-[#F1F5F7] text-[#64748B]"
              }`}
            >
              {room.theme || "General"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-1">
          <p
            className={`text-[13px] truncate flex-1 min-w-0 ${
              isActive ? "text-[#EAF1F3]" : "text-[#94A3B8]"
            }`}
          >
            {getLastMessageText()}
          </p>

          {/* Notificaciones de mensajes sin leer */}
          {unreadCount > 0 && !isActive && (
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#245B70] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};

export default RoomCard;
