import { AnimatePresence } from "motion/react";
import BabelDuoLogo from "../../assets/img/logo.png";

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <div className="w-full flex items-center justify-center min-h-[100dvh] md:min-h-0 py-4 sm:py-6 px-3 sm:px-4">
      {/* Contenedor principal */}
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[540px] border border-[#E5EEF1]">
        {/* Panel izquierdo: Identidad visual de Babel Dúo */}
        <div className="w-full md:w-1/2 min-h-[112px] md:min-h-0 bg-gradient-to-br from-[#123D4C] via-[#174A5B] to-[#245B70] px-5 py-4 md:p-8 lg:p-12 flex flex-row md:flex-col items-center justify-center text-left md:text-center gap-4 md:gap-0 relative overflow-hidden md:border-r border-[#327A8C]/20">
          {/* Efectos decorativos de fondo */}
          <div className="absolute top-[-40px] left-[-40px] w-60 h-60 rounded-full bg-[#ff6000]/15 blur-[70px] pointer-events-none animate-pulse duration-[6s]" />

          <div className="absolute bottom-[-30px] right-[-30px] w-72 h-72 rounded-full bg-[#5B9EAE]/20 blur-[90px] pointer-events-none animate-pulse duration-[8s]" />

          <div className="absolute w-48 h-48 rounded-full bg-[#327A8C]/10 blur-[80px] pointer-events-none" />

          {/* Logo de la aplicación */}
          <img
            src={BabelDuoLogo}
            alt="Babel Duo"
            className="w-16 sm:w-20 md:w-36 h-auto shrink-0 z-10 drop-shadow-[0_8px_16px_rgba(0,0,0,0.18)]"
          />

          {/* Nombre y descripción */}
          <div className="z-10 min-w-0">
            <h1 className="text-lg sm:text-xl md:text-4xl font-black text-white tracking-tight font-display md:mt-4 md:mb-2 drop-shadow-md">
              Babel Duo
            </h1>

            <p className="text-[#D0E0E5] text-[10px] sm:text-xs md:text-sm max-w-[280px] leading-relaxed font-semibold mt-1">
              Comunícate sin barreras. Traducción en tiempo real para tus
              conversaciones.
            </p>
          </div>
        </div>

        {/* Panel derecho: Formularios de autenticación */}
        <div className="w-full md:w-1/2 bg-white px-5 py-7 sm:p-8 md:p-10 lg:p-12 flex flex-col justify-center relative flex-1">
          {/* Renderiza el formulario correspondiente */}
          <AnimatePresence mode="wait">{children}</AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
