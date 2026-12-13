import { Search, Key, Plus } from "lucide-react";

interface RoomSearchProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  onJoin: () => void;
  onCreate: () => void;
  isGuest: boolean;
}

const RoomSearch: React.FC<RoomSearchProps> = ({
  searchTerm,
  setSearchTerm,
  onJoin,
  onCreate,
  isGuest,
}) => {
  return (
    <div className="px-4 py-5 bg-white border-r border-[#DCE7EB] flex items-center gap-3">
      {/* Campo de búsqueda */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] stroke-[1.5]" />

        <input
          data-tour="room-search"
          type="text"
          placeholder="Buscar salas..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#EAF1F3] border border-transparent rounded-xl pl-9 pr-3 py-3 text-[14px] outline-none focus:bg-white focus:border-[#245B70] focus:ring-2 focus:ring-[#245B70]/15 transition-all text-[#174A5B] placeholder-[#8496A0]"
        />
      </div>

      {/* Botones de acciones rápidas */}
      <div className="flex gap-1 shrink-0">
        {/* Ingresar código de invitación */}
        <button
          type="button"
          data-tour="room-join"
          onClick={onJoin}
          title="Ingresar código de invitación"
          className="p-1.5 text-[#245B70] hover:text-[#174A5B] hover:bg-[#EAF1F3] rounded-lg transition-colors active:scale-95"
        >
          <Key className="w-4.5 h-4.5" />
        </button>

        {/* Crear nueva sala */}
        {!isGuest && (
          <button
            type="button"
            data-tour="room-create"
            onClick={onCreate}
            title="Crear nueva sala"
            className="p-1.5 text-[#245B70] hover:text-[#174A5B] hover:bg-[#EAF1F3] rounded-lg transition-colors active:scale-95"
          >
            <Plus className="w-4.5 h-4.5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default RoomSearch;
