import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = { title: "Entrar · Voz" };

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full anim-fade-up">
        <div className="mb-10">
          <div className="text-amber-700 text-[10px] uppercase tracking-[0.28em] mb-4 font-mono">
            Encuesta · Comentarios
          </div>
          <h1 className="font-display text-[3.5rem] leading-[0.92] text-stone-900 mb-5">
            Voz
            <br />
            <span className="italic font-light text-amber-700">colectiva.</span>
          </h1>
          <p className="text-stone-600 leading-relaxed text-[15px]">
            Introduce tu email corporativo. Te enviaremos un enlace para entrar
            sin contraseña. Trabajarás los comentarios de la encuesta junto al
            resto del equipo.
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
