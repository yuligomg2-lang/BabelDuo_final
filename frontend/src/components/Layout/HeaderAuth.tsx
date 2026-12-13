import { motion, AnimatePresence } from "motion/react";
import type { UserProfile } from "../../types";
import { LANGUAGES } from "../../types";
import { LogOut, Settings as SettingsIcon } from "lucide-react";

interface HeaderAuthProps {
  user: UserProfile;
  showSettings: boolean;
  language: string;
  interests: string;
  loading: boolean;

  setShowSettings: (value: boolean) => void;
  setLanguage: (value: string) => void;
  setInterests: (value: string) => void;

  handleSaveSettings: () => void;
  handleSignOut: () => void;
}

/**
 * Calcula el tiempo restante antes de que expire
 * la sesión de un usuario invitado.
 */
const getRemainingTime = (user: UserProfile) => {
  if (!user.expiresAt) return "";

  const diff = new Date(user.expiresAt).getTime() - Date.now();

  if (diff <= 0) {
    return "Expirada";
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (days > 0) {
    return `${days} d ${hours} h`;
  }

  if (hours > 0) {
    return `${hours} h`;
  }

  return `${minutes} min`;
};

export default function HeaderAuth({
  user,
  showSettings,
  language,
  interests,
  loading,
  setShowSettings,
  setLanguage,
  setInterests,
  handleSaveSettings,
  handleSignOut,
}: HeaderAuthProps) {
  return (
    <div className="relative">
      {/* Encabezado del usuario autenticado */}
      <div className="flex items-center gap-4 bg-white px-4 py-3 border-b border-[#DCE7EB]">
        {/* Avatar del usuario */}
        <img
          src={
            user.photoURL ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              user.displayName,
            )}&background=245B70&color=ffffff`
          }
          className="w-11 h-11 rounded-xl border border-[#DCE7EB] object-cover"
          alt={user.displayName}
          referrerPolicy="no-referrer"
        />

        {/* Información del usuario */}
        <div className="flex-1 min-w-0 text-left">
          <p className="text-base font-bold text-[#174A5B] truncate">
            {user.displayName}
          </p>

          <div className="flex items-center gap-1.5 mt-1.5">
            {/* Idioma preferido */}
            <span className="text-[11px] bg-[#EAF1F3] text-[#245B70] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
              {user.language}
            </span>

            {/* Estado de usuario invitado */}
            {user.isGuest && (
              <span className="text-[11px] bg-[#F1F5F7] text-[#64748B] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                Guest • ⏱ {getRemainingTime(user)}
              </span>
            )}
          </div>
        </div>

        {/* Configuración */}
        <button
          type="button"
          data-tour="settings-button"
          onClick={() => setShowSettings(!showSettings)}
          className="p-1.5 text-[#64748B] hover:text-[#245B70] transition-colors rounded-lg hover:bg-[#EAF1F3]"
          aria-label="Configuración"
          title="Configuración"
        >
          <SettingsIcon className="w-5 h-5" />
        </button>

        {/* Cerrar sesión */}
        <button
          type="button"
          onClick={handleSignOut}
          className="p-1.5 text-[#64748B] hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
        >
          <LogOut className="w-[18px] h-[18px]" />
        </button>
      </div>

      {/* Panel de configuración */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            data-tour="settings-panel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute top-full right-0 mt-2.5 w-68 bg-white rounded-2xl shadow-xl border border-[#DCE7EB] p-4.5 z-50 text-left"
          >
            <h3 className="font-extrabold text-[#174A5B] font-display text-sm mb-3">
              Configuración de Perfil
            </h3>

            {/* Formulario de configuración */}
            <div className="flex flex-col gap-3.5 mb-4">
              {/* Idioma */}
              <div>
                <label className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider mb-1 block">
                  Idioma de preferencia
                </label>

                <select
                  data-tour="settings-language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full p-2.5 border border-[#DCE7EB] rounded-xl text-xs bg-[#F5F9FA] focus:bg-white focus:outline-none focus:border-[#245B70] focus:ring-2 focus:ring-[#245B70]/10 font-semibold text-[#334155]"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Intereses */}
              <div>
                <label className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider mb-1 block">
                  Intereses (Separados por coma)
                </label>

                <input
                  type="text"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="Tecnología, Cine, Viajes..."
                  className="w-full p-2.5 border border-[#DCE7EB] rounded-xl text-xs bg-[#F5F9FA] focus:bg-white focus:outline-none focus:border-[#245B70] focus:ring-2 focus:ring-[#245B70]/10 font-semibold text-[#334155] placeholder-[#94A3B8]"
                />
              </div>
            </div>

            {/* Acciones del formulario */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="flex-1 py-2 border border-[#DCE7EB] text-[#64748B] rounded-full text-xs font-bold hover:bg-[#F5F9FA] active:scale-95 transition-all cursor-pointer text-center"
              >
                Cancelar
              </button>

              <button
                type="button"
                data-tour="settings-save"
                onClick={handleSaveSettings}
                disabled={loading}
                className="flex-1 py-2 bg-[#245B70] text-white rounded-full text-xs font-bold hover:bg-[#174A5B] active:scale-95 transition-all cursor-pointer text-center disabled:opacity-50"
              >
                {loading ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
