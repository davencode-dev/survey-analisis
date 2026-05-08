type HeaderProps = {
  displayName: string;
};

export function Header({ displayName }: HeaderProps) {
  const initial = displayName.trim().slice(0, 1).toUpperCase() || "·";

  return (
    <header className="border-b border-stone-300/70 bg-stone-100/90 backdrop-blur sticky top-0 z-10">
      <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-2xl text-stone-900">
            Voz<span className="italic text-amber-700">.</span>
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-stone-500 hidden sm:inline">
            Encuesta · Comentarios
          </span>
        </div>
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="group flex items-center gap-2 text-sm text-stone-700 hover:text-amber-700 transition-colors"
            title="Cerrar sesión"
          >
            <span className="w-7 h-7 rounded-full bg-stone-900 text-stone-50 flex items-center justify-center text-xs font-medium">
              {initial}
            </span>
            <span className="hidden sm:inline">{displayName}</span>
          </button>
        </form>
      </div>
    </header>
  );
}
