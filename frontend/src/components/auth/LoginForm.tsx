import { motion } from "motion/react";
import {
  Mail,
  Lock,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import googleLogo from "../../assets/img/logogoogle.png";
import { useState } from "react";

/**
 * Propiedades que recibe el componente LoginForm
 * desde Auth.tsx para controlar el formulario
 * y ejecutar las diferentes opciones de autenticación.
 */
interface LoginFormProps {
  email: string;
  password: string;
  loading: boolean;
  error: string | null;
  successMessage: string | null;

  setEmail: (value: string) => void;
  setPassword: (value: string) => void;

  handleEmailSignIn: (e: React.FormEvent) => void;
  handleGoogleSignIn: () => void;
  handleGuestSignIn: () => void;

  onRegister: () => void;
  onForgotPassword: () => void;

  setError: (value: string | null) => void;
  setSuccessMessage: (value: string | null) => void;
}

/**
 * Componente encargado de mostrar el formulario de inicio de sesión.
 */
export default function LoginForm({
  email,
  password,
  loading,
  error,
  successMessage,
  setEmail,
  setPassword,
  handleEmailSignIn,
  handleGoogleSignIn,
  handleGuestSignIn,
  onRegister,
  onForgotPassword,
  setError,
  setSuccessMessage,
}: LoginFormProps) {
  // Controla la visibilidad de la contraseña
  const [showPassword, setShowPassword] = useState(false);

  return (
    <motion.div
      key="login-form"
      initial={{ opacity: 0, x: 15 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -15 }}
      transition={{ duration: 0.2 }}
      className="w-full"
    >
      {/* Título y descripción */}
      <h2 className="text-xl sm:text-2xl font-extrabold text-[#174A5B] tracking-tight font-display mb-1 text-left">
        Bienvenido de nuevo
      </h2>

      <p className="text-xs text-[#64748B] mb-6 font-medium text-left">
        Inicia sesión en tu cuenta.
      </p>

      {/* Formulario principal */}
      <form
        onSubmit={handleEmailSignIn}
        className="flex flex-col w-full text-left"
      >
        {/* Mensaje de éxito */}
        {successMessage && (
          <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-2xl flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Mensaje de error */}
        {error && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-100 text-red-700 text-xs rounded-2xl flex items-center gap-2 font-semibold animate-pulse">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Campo de correo electrónico */}
        <div className="relative mb-3.5">
          <Mail className="w-4.5 h-4.5 text-[#64748B] absolute left-4.5 top-1/2 -translate-y-1/2 stroke-[1.5]" />

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Correo electrónico"
            className="w-full pl-12 pr-5 py-3 bg-white border border-[#DCE9ED] rounded-full text-xs sm:text-sm outline-none focus:border-[#327A8C] focus:ring-1 focus:ring-[#327A8C]/25 transition-all text-[#174A5B] font-medium placeholder-[#94A3B8] shadow-sm hover:border-[#B8CDD4]"
            required
            disabled={loading}
          />
        </div>

        {/* Campo de contraseña */}
        <div className="relative">
          <Lock className="w-4.5 h-4.5 text-[#64748B] absolute left-4.5 top-1/2 -translate-y-1/2 stroke-[1.5]" />

          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
            className="w-full pl-12 pr-12 py-3 bg-white border border-[#DCE9ED] rounded-full text-xs sm:text-sm outline-none focus:border-[#327A8C] focus:ring-1 focus:ring-[#327A8C]/25 transition-all text-[#174A5B] font-medium placeholder-[#94A3B8] shadow-sm hover:border-[#B8CDD4]"
            required
            disabled={loading}
          />

          {/* Mostrar u ocultar contraseña */}
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#245B70] transition-colors cursor-pointer"
            aria-label={
              showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {showPassword ? (
              <EyeOff className="w-4.5 h-4.5" />
            ) : (
              <Eye className="w-4.5 h-4.5" />
            )}
          </button>
        </div>

        {/* Recuperación de contraseña */}
        <div className="flex justify-end mt-2.5 mb-5">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setSuccessMessage(null);
              onForgotPassword();
            }}
            className="text-xs font-bold text-[#ff6000] hover:text-[#e05300] hover:underline cursor-pointer transition-colors"
            disabled={loading}
          >
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        {/* Botón de inicio de sesión */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-[#245B70] text-white font-bold rounded-full text-xs sm:text-sm hover:bg-[#174A5B] active:scale-[0.98] transition-all shadow-md shadow-[#245B70]/20 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? "Iniciando sesión..." : "Iniciar sesión"}
        </button>

        {/* Separador */}
        <div className="relative my-4 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E5EEF1]"></div>
          </div>

          <span className="relative px-3 bg-white text-[10px] text-[#94A3B8] font-bold uppercase tracking-wider">
            o
          </span>
        </div>

        {/* Inicio de sesión con Google */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full py-2.5 bg-white border border-[#DCE9ED] text-[#475569] rounded-full font-bold flex items-center justify-center gap-2.5 hover:bg-[#F5F9FA] active:scale-[0.98] transition-all text-xs sm:text-sm shadow-sm cursor-pointer hover:border-[#B8CDD4]"
        >
          <img src={googleLogo} alt="Google" className="w-5 h-5" />
          Continuar con Google
        </button>

        {/* Acceso como invitado */}
        <div className="text-center mt-4">
          <button
            type="button"
            onClick={handleGuestSignIn}
            disabled={loading}
            className="text-xs font-semibold text-[#64748B] hover:text-[#245B70] hover:underline cursor-pointer transition-colors"
          >
            Continuar como invitado
          </button>
        </div>

        {/* Registro */}
        <div className="text-center mt-5">
          <p className="text-xs text-[#64748B] font-semibold direct-action">
            ¿No tienes una cuenta?{" "}
            <button
              type="button"
              onClick={() => {
                setError(null);
                setSuccessMessage(null);
                onRegister();
              }}
              className="text-[#ff6000] font-bold hover:text-[#e05300] hover:underline transition-all cursor-pointer"
              disabled={loading}
            >
              Crear una cuenta
            </button>
          </p>
        </div>
      </form>
    </motion.div>
  );
}
