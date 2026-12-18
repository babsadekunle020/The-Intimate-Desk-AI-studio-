export default function App() {
  if (typeof document !== 'undefined' && document.getElementById('main-content')) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#080808] text-white flex items-center justify-center px-6 py-16">
      <div className="max-w-xl text-center">
        <p className="text-xs uppercase tracking-[0.18em] text-[#FFE500] mb-4">
          The Intimate Desk &middot; Intimacy Without Ignorance
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight mb-4">
          Calm, credible guidance for adults 18+.
        </h1>
        <p className="text-neutral-300 mb-8">
          Explore our guides, topic hubs, conversation scripts, and The Desk Brief newsletter.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a className="pill-cta" href="/">
            <span>Return home</span>
          </a>
          <a className="ghost-cta" href="/free-guide/">
            <span>Get the free guide</span>
          </a>
        </div>
      </div>
    </main>
  );
}
