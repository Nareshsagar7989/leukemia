import { Microscope, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-orange-200/80 bg-white py-12"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 text-white">
              <Microscope className="h-4 w-4" />
            </span>
            <span className="font-display text-base font-bold text-slate-900">
              Leukemia Detection <span className="text-orange-600">AI</span>
            </span>
          </div>
          <p className="mt-2 max-w-sm text-xs text-slate-600">
            Two-stage deep learning &amp; cytomorphological blood smear analysis
            with Grad-CAM interpretability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
          <a href="#home" className="hover:text-orange-600">
            Home
          </a>
          <a href="#about" className="hover:text-orange-600">
            About
          </a>
          <a href="#how-it-works" className="hover:text-orange-600">
            How It Works
          </a>
          <a href="#detect" className="hover:text-orange-600">
            Detect Leukemia
          </a>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <Mail className="h-3.5 w-3.5 text-orange-600" />
            research@leukemia-ai.local
          </span>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-7xl border-t border-orange-100 px-4 pt-6 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
        &copy; {new Date().getFullYear()} Leukemia Detection AI. Educational
        &amp; Research Project.
      </div>
    </footer>
  );
}
