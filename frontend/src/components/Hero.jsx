import { ArrowRight, Activity, Microscope, ShieldCheck } from "lucide-react";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-orange-300/70 bg-gradient-to-b from-orange-200/80 via-orange-100 to-amber-100/60 py-20 sm:py-28"
    >
      <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-orange-400/15 blur-3xl" />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-300 bg-orange-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-orange-700">
            <Activity className="h-3.5 w-3.5" />
            Two-Stage Deep Learning &amp; Grad-CAM
          </span>

          <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            AI-Powered{" "}
            <span className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
              Leukemia Detection
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Leveraging Artificial Intelligence to analyze blood smear images and
            assist in leukemia classification.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#detect"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105"
            >
              Start Detection
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#about"
              className="inline-flex items-center gap-2 rounded-xl border border-orange-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-orange-500 hover:text-orange-700"
            >
              Learn More
            </a>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80 shadow-2xl shadow-cyan-950/40 backdrop-blur">
            <img
              src="/images/hero-blood-ai.jpg"
              alt="AI-powered microscopic blood smear analysis with Grad-CAM"
              className="h-60 w-full object-cover sm:h-72"
            />
            <div className="p-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
                    <Microscope className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-semibold text-white">
                      Blood Smear Analysis Pipeline
                    </p>
                    <p className="text-xs text-slate-400">
                      EfficientNetB0 + Cytomorphological Ensemble
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300">
                  Active
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <p className="text-xs font-medium text-slate-400">Stage 1</p>
                  <p className="mt-1 font-display text-sm font-semibold text-white">
                    Normal vs. Leukemic
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <p className="text-xs font-medium text-slate-400">Stage 2</p>
                  <p className="mt-1 font-display text-sm font-semibold text-white">
                    Sub-type + Grad-CAM
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-800/80 bg-slate-950/50 px-4 py-2.5 text-xs text-slate-300">
                <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-400" />
                Single-image, batch upload, history, and PDF reports.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
