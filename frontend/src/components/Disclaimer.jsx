import { AlertTriangle } from "lucide-react";

export default function Disclaimer() {
  return (
    <section className="py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-start gap-4 rounded-2xl border border-amber-300 bg-amber-100/70 p-5 sm:p-6">
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-amber-800">
              Medical Disclaimer
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-amber-950/90">
              This application is developed for educational and research
              purposes. AI-generated predictions are not a substitute for
              professional medical diagnosis. Please consult a qualified
              healthcare professional for medical evaluation.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
