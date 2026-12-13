import { motion } from "motion/react";
import {
  Mail,
  Lock,
  AlertCircle,
  User as UserIcon,
  Eye,
  EyeOff,
} from "lucide-react";
import googleLogo from "../../assets/img/logogoogle.png";
import { useState } from "react";

/**
 * Propiedades recibidas por el componente RegisterForm.
 */
interface RegisterFormProps {
  displayName: string;
  email: string;
  password: string;

  loading: boolean;
  error: string | null;
  successMessage: string | null;

  setDisplayName: (value: string) => void;
  setEmail: (value: string) => void;
  setPassword: (value: string) => void;

  handleEmailSignUp: (e: React.FormEvent) => void;
  handleGoogleSignIn: () => void;

  onLogin: () => void;

  setError: (value: string | null) => void;
  setSuccessMessage: (value: string | null) => void;
}

/**
 * Componente encargado de mostrar el formulario de registro.
 */
export default function RegisterForm({
  displayName,
  email,
  password,
  loading,
  error,
  successMessage,
  setDisplayName,
  setEmail,
  setPassword,
  handleEmailSignUp,
  handleGoogleSignIn,
  onLogin,
  setError,
  setSuccessMessage,
}: RegisterFormProps) {
  // Controla la visibilidad de la contraseña
  const [showPassword, setShowPassword] = useState(false);

  return (
    <motion.div
      key="register-form"
      initial={{ opacity: 0, x: 15 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -15 }}
      transition={{ duration: 0.2 }}
      className="w-full"
    >
      {/* Título y descripción del formulario */}
      <h2 className="text-xl sm:text-2xl font-extrabold text-[#174A5B] tracking-tight font-display mb-1 text-left">
        Crear una cuenta
      </h2>

      <p className="text-xs text-[#64748B] mb-6 font-medium text-left">
        Únete a Babel Dúo y conecta idiomas sin barreras
      </p>

      {/* Formulario de registro */}
      <form
        onSubmit={handleEmailSignUp}
        className="flex flex-col w-full text-left"
      >
        {/* Mensaje de error */}
        {error && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-100 text-red-700 text-xs rounded-2xl flex items-center gap-2 font-semibold">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Mensaje de registro exitoso */}
        {successMessage && (
          <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-2xl flex items-center gap-2 font-semibold">
            <span className="text-emerald-600 font-bold">✓</span>
            <span>{successMessage}</span>
          </div>
        )}

        {/* Campo para ingresar el nombre del usuario */}
        <div className="relative mb-3.5">
          <UserIcon className="w-4.5 h-4.5 text-[#64748B] absolute left-4.5 top-1/2 -translate-y-1/2 stroke-[1.5]" />

          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Tu nombre o nombre de usuario"
            className="w-full pl-12 pr-5 py-3 bg-white border border-[#DCE9ED] rounded-full text-xs sm:text-sm outline-none focus:border-[#327A8C] focus:ring-1 focus:ring-[#327A8C]/25 transition-all text-[#174A5B] font-medium placeholder-[#94A3B8] shadow-sm hover:border-[#B8CDD4]"
            required
            disabled={loading}
          />
        </div>

        {/* Campo para ingresar el correo electrónico */}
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

        {/* Campo para ingresar la contraseña */}
        <div className="relative mb-5">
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
            disabled={loading}
          >
            {showPassword ? (
              <EyeOff className="w-4.5 h-4.5" />
            ) : (
              <Eye className="w-4.5 h-4.5" />
            )}
          </button>
        </div>

        {/* Botón para registrar un nuevo usuario */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-[#245B70] text-white font-bold rounded-full text-xs sm:text-sm hover:bg-[#174A5B] active:scale-[0.98] transition-all shadow-md shadow-[#245B70]/20 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? "Creando cuenta..." : "Registrarse"}
        </button>

        {/* Separador entre métodos de autenticación */}
        <div className="relative my-4 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E5EEF1]"></div>
          </div>

          <span className="relative px-3 bg-white text-[10px] text-[#94A3B8] font-bold uppercase tracking-wider">
            o
          </span>
        </div>

        {/* Botón para iniciar sesión con Google */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full py-2.5 bg-white border border-[#DCE9ED] text-[#475569] rounded-full font-bold flex items-center justify-center gap-2.5 hover:bg-[#F5F9FA] active:scale-[0.98] transition-all text-xs sm:text-sm shadow-sm cursor-pointer hover:border-[#B8CDD4]"
        >
          <img src={googleLogo} alt="Google" className="w-5 h-5" />
          Continuar con Google
        </button>

        {/* Enlace para cambiar al formulario de inicio de sesión */}
        <div className="text-center mt-5">
          <p className="text-xs text-[#64748B] font-semibold animate-fade-in">
            ¿Ya tienes una cuenta?{" "}
            <button
              type="button"
              onClick={() => {
                onLogin();
                setError(null);
                setSuccessMessage(null);
              }}
              className="text-[#ff6000] font-bold hover:text-[#e05300] hover:underline transition-all cursor-pointer"
              disabled={loading}
            >
              Iniciar sesión
            </button>
          </p>
        </div>
      </form>
    </motion.div>
  );
}
