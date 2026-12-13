import { useState } from "react";
import { BookOpen, UserRoundPen } from "lucide-react";

interface SidebarToolsProps {
  onStartTour: () => void;
  onOpenProfile: () => void;
}

export default function SidebarTools({
  onStartTour,
  onOpenProfile,
}: SidebarToolsProps) {
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const handleOpenTour = () => {
    setActiveTool("tour");
    onStartTour();
  };

  const handleOpenProfile = () => {
    setActiveTool("profile");
    onOpenProfile();
  };

  return (
    <aside
      className="w-full md:w-16 h-16 md:h-screen shrink-0
      bg-white border-t md:border-t-0 md:border-r border-[#E5E5E5]
      flex flex-row md:flex-col items-center
      justify-around md:justify-start
      py-2 md:py-5 px-4 md:px-0 gap-3"
    >
      {/* Tutorial */}
      <button
        type="button"
        data-tour="sidebar-tour"
        onClick={handleOpenTour}
        title="Tutorial guiado"
        aria-label="Abrir tutorial guiado"
        aria-pressed={activeTool === "tour"}
        className={`w-10 h-10 shrink-0 flex items-center justify-center
          rounded-lg transition-all duration-200
          ${
            activeTool === "tour"
              ? "bg-[#F0F0F0] text-[#171717]"
              : "text-[#555555] hover:bg-[#F5F5F5] hover:text-[#171717]"
          }`}
      >
        <BookOpen size={19} strokeWidth={activeTool === "tour" ? 2.3 : 1.8} />
      </button>

      {/* Perfil */}
      <button
        type="button"
        data-tour="sidebar-profile"
        onClick={handleOpenProfile}
        title="Actualizar perfil"
        aria-label="Abrir configuración del perfil"
        aria-pressed={activeTool === "profile"}
        className={`w-10 h-10 shrink-0 flex items-center justify-center
          rounded-lg transition-all duration-200
          ${
            activeTool === "profile"
              ? "bg-[#F0F0F0] text-[#171717]"
              : "text-[#555555] hover:bg-[#F5F5F5] hover:text-[#171717]"
          }`}
      >
        <UserRoundPen
          size={19}
          strokeWidth={activeTool === "profile" ? 2.3 : 1.8}
        />
      </button>
    </aside>
  );
}
