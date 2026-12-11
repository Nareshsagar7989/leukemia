import { UploadCloud, Cpu, FileCheck2 } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: UploadCloud,
    title: "Upload Image",
    description:
      "Upload a supported microscopic blood smear image (JPG, PNG, BMP, or TIFF) for single or batch analysis.",
  },
  {
    step: "02",
    icon: Cpu,
    title: "AI Analysis",
    description:
      "The trained two-stage machine learning pipeline extracts deep & cytomorphological features and runs inference.",
  },
  {
    step: "03",
    icon: FileCheck2,
    title: "View Results",
    description:
      "Inspect the predicted class, confidence score, Grad-CAM heatmap, and download a PDF summary report.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-b border-orange-300/70 bg-orange-200/45 py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
            Workflow
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Three simple steps from microscopic image upload to interpretable
            classification results.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ step, icon: Icon, title, description }) => (
            <div
              key={step}
              className="relative rounded-2xl border border-orange-200/80 bg-white/90 p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <span className="font-display text-3xl font-extrabold text-orange-200">
                {step}
              </span>
              <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-orange-100 to-amber-100 text-orange-600">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-slate-900">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
