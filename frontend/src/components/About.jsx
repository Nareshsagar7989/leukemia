import { Dna, HeartPulse, Layers, Eye } from "lucide-react";

const ABOUT_CARDS = [
  {
    icon: Dna,
    title: "What Leukemia Is",
    description:
      "Leukemia is a hematologic malignancy characterized by the rapid proliferation of abnormal white blood cells in the bone marrow and peripheral blood.",
  },
  {
    icon: HeartPulse,
    title: "Why Early Identification Matters",
    description:
      "Timely screening of microscopic blood smears helps clinicians prioritize confirmatory testing and initiate targeted treatment earlier.",
  },
  {
    icon: Layers,
    title: "Two-Stage AI Classification",
    description:
      "Stage 1 combines ImageNet-pretrained EfficientNetB0 features with 16 cytomorphological features; Stage 2 classifies leukemic sub-types.",
  },
  {
    icon: Eye,
    title: "Visual Interpretability",
    description:
      "Grad-CAM heatmaps highlight the cellular and nuclear regions that influenced the model's prediction for transparent research review.",
  },
];

export default function About() {
  return (
    <section id="about" className="border-b border-orange-200/70 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
            About The Project
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
            Assisting Blood Smear Analysis with AI
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Designed as an educational and research decision-support tool for
            microscopic peripheral blood smear screening.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/60">
          <img
            src="/images/about-microscopy.jpg"
            alt="Laboratory microscopy blood smear diagnostic view"
            className="h-56 w-full object-cover sm:h-72"
          />
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ABOUT_CARDS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-orange-200/80 bg-white/90 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-400 hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-900">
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
