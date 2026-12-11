import React from "react";

export function PredictionBarChart({ result }) {
  if (!result) return null;

  const isLeukemic = result.stage1_prediction === "Leukemic";
  const leukemicPct = isLeukemic
    ? result.stage1_confidence * 100
    : (1 - result.stage1_confidence) * 100;
  const normalPct = 100 - leukemicPct;

  const bars = [
    { label: "Normal", value: normalPct, color: "bg-emerald-500" },
    { label: "Leukemic", value: leukemicPct, color: "bg-rose-500" },
  ];

  if (result.subtype_prediction && typeof result.subtype_confidence === "number") {
    const subPct = result.subtype_confidence * 100;
    const otherLabel =
      result.subtype_prediction === "Pre-B ALL" ? "Pro-B ALL" : "Pre-B ALL";
    bars.push(
      { label: result.subtype_prediction, value: subPct, color: "bg-amber-500" },
      { label: otherLabel, value: 100 - subPct, color: "bg-slate-300" }
    );
  }

  return (
    <div className="rounded-2xl border border-orange-200 bg-white/90 p-5 shadow-sm">
      <h4 className="font-display text-sm font-bold text-slate-900">
        Confidence Breakdown (Bar Graph)
      </h4>
      <div className="mt-4 flex h-40 items-end justify-around gap-3 border-b border-orange-200 pb-2">
        {bars.map((b) => (
          <div key={b.label} className="flex h-full flex-1 flex-col items-center justify-end">
            <span className="mb-1 text-[11px] font-semibold text-slate-700">
              {b.value.toFixed(1)}%
            </span>
            <div className="flex h-28 w-10 items-end overflow-hidden rounded-t-lg bg-orange-100">
              <div
                className={`w-full rounded-t-lg transition-all duration-700 ${b.color}`}
                style={{ height: `${Math.max(4, b.value)}%` }}
              />
            </div>
            <span className="mt-1.5 text-center text-[11px] font-medium text-slate-600">
              {b.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DistributionPieChart({ items = [], title = "Normal vs. Leukemic (Pie Chart)" }) {
  if (!items.length) return null;
  const normal = items.filter((i) => i.stage1_prediction === "Normal").length;
  const leukemic = items.length - normal;
  const normalPct = (normal / items.length) * 100;
  const leukemicPct = 100 - normalPct;

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const normalDash = (normalPct / 100) * circumference;

  return (
    <div className="rounded-2xl border border-orange-200 bg-white/90 p-5 shadow-sm">
      <h4 className="font-display text-sm font-bold text-slate-900">{title}</h4>
      <div className="mt-4 flex items-center gap-6">
        <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="transparent"
            stroke="#f43f5e"
            strokeWidth="14"
          />
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="transparent"
            stroke="#10b981"
            strokeWidth="14"
            strokeDasharray={`${normalDash} ${circumference}`}
          />
        </svg>
        <div className="space-y-2 text-xs font-medium text-slate-700">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-emerald-500" />
            <span>
              Normal: {normal} ({normalPct.toFixed(1)}%)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-rose-500" />
            <span>
              Leukemic: {leukemic} ({leukemicPct.toFixed(1)}%)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConfidenceLineChart({ items = [] }) {
  if (items.length < 2) return null;
  const recent = items.slice(0, 10).reverse();
  const width = 300;
  const height = 100;
  const pad = 12;

  const points = recent
    .map((item, idx) => {
      const x =
        pad + (idx / Math.max(1, recent.length - 1)) * (width - pad * 2);
      const y =
        height - pad - item.stage1_confidence * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="rounded-2xl border border-orange-200 bg-white/90 p-5 shadow-sm">
      <h4 className="font-display text-sm font-bold text-slate-900">
        Confidence Trend (Line Chart)
      </h4>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mt-3 h-28 w-full overflow-visible"
      >
        <line
          x1={pad}
          y1={height - pad}
          x2={width - pad}
          y2={height - pad}
          stroke="#fed7aa"
          strokeWidth="1"
        />
        <polyline
          fill="none"
          stroke="#ea580c"
          strokeWidth="2.5"
          points={points}
        />
        {recent.map((item, idx) => {
          const x =
            pad + (idx / Math.max(1, recent.length - 1)) * (width - pad * 2);
          const y =
            height - pad - item.stage1_confidence * (height - pad * 2);
          return (
            <circle
              key={item.id || idx}
              cx={x}
              cy={y}
              r="3.5"
              fill="#ea580c"
            />
          );
        })}
      </svg>
      <p className="mt-1 text-[11px] text-slate-500">
        Last {recent.length} scans (Stage 1 confidence)
      </p>
    </div>
  );
}

export function ModelMetricsSection() {
  return (
    <section className="border-b border-orange-300/70 bg-orange-100/60 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
            Model Evaluation
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold text-slate-900">
            Analytics, ROC Curve &amp; Confusion Matrix
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Benchmark evaluation metrics from the two-stage deep learning
            framework.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {/* Vertical Bar Graph */}
          <div className="rounded-3xl border border-orange-200 bg-white/95 p-6 shadow-sm">
            <h3 className="font-display text-base font-bold text-slate-900">
              Model Accuracy (Bar Graph)
            </h3>
            <div className="mt-4 flex h-36 items-end justify-around gap-2 border-b border-orange-200 pb-2">
              {[
                { label: "S1 Acc", val: 96.4, color: "bg-orange-500" },
                { label: "S1 AUC", val: 98.65, color: "bg-amber-500" },
                { label: "S2 Acc", val: 99.15, color: "bg-emerald-500" },
                { label: "S2 AUC", val: 99.98, color: "bg-sky-500" },
              ].map((m) => (
                <div key={m.label} className="flex h-full flex-1 flex-col items-center justify-end">
                  <span className="mb-1 text-[10px] font-semibold text-slate-700">
                    {m.val}%
                  </span>
                  <div className="flex h-24 w-8 items-end overflow-hidden rounded-t-md bg-orange-100">
                    <div
                      className={`w-full rounded-t-md ${m.color}`}
                      style={{ height: `${m.val}%` }}
                    />
                  </div>
                  <span className="mt-1.5 text-[10px] font-medium text-slate-600">
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Pie Chart */}
          <div className="rounded-3xl border border-orange-200 bg-white/95 p-6 shadow-sm">
            <h3 className="font-display text-base font-bold text-slate-900">
              Dataset Classes (Pie Chart)
            </h3>
            <div className="mt-4 flex items-center gap-5">
              <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
                <circle cx="48" cy="48" r="36" fill="transparent" stroke="#f43f5e" strokeWidth="14" />
                <circle
                  cx="48"
                  cy="48"
                  r="36"
                  fill="transparent"
                  stroke="#f59e0b"
                  strokeWidth="14"
                  strokeDasharray="155 226"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="36"
                  fill="transparent"
                  stroke="#10b981"
                  strokeWidth="14"
                  strokeDasharray="75 226"
                />
              </svg>
              <div className="space-y-2 text-xs font-medium text-slate-700">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-emerald-500" />
                  <span>Normal (Benign)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-amber-500" />
                  <span>Pre-B ALL</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-500" />
                  <span>Pro-B ALL</span>
                </div>
              </div>
            </div>
          </div>

          {/* Line Chart */}
          <div className="rounded-3xl border border-orange-200 bg-white/95 p-6 shadow-sm">
            <h3 className="font-display text-base font-bold text-slate-900">
              Training Accuracy (Line Chart)
            </h3>
            <svg viewBox="0 0 240 110" className="mt-4 h-28 w-full">
              <line x1="20" y1="95" x2="225" y2="95" stroke="#fed7aa" strokeWidth="1" />
              <polyline
                fill="none"
                stroke="#ea580c"
                strokeWidth="2.5"
                points="20,78 60,55 100,38 140,26 180,18 220,12"
              />
              {[
                [20, 78],
                [60, 55],
                [100, 38],
                [140, 26],
                [180, 18],
                [220, 12],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="3.5" fill="#ea580c" />
              ))}
            </svg>
            <p className="mt-1 text-[11px] text-slate-500">
              Epoch progression (Transfer Learning → Fine-Tuning)
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {/* ROC Curve */}
          <div className="rounded-3xl border border-orange-200 bg-white/95 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                ROC-AUC Performance
              </h3>
              <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                Stage 1: 98.65% | Stage 2: 99.98%
              </span>
            </div>
            <svg viewBox="0 0 260 180" className="mt-4 w-full">
              <rect
                x="30"
                y="10"
                width="210"
                height="145"
                fill="#fff7ed"
                stroke="#fed7aa"
              />
              <line
                x1="30"
                y1="155"
                x2="240"
                y2="10"
                stroke="#94a3b8"
                strokeDasharray="4 4"
              />
              <path
                d="M 30 155 Q 34 22 240 10"
                fill="none"
                stroke="#ea580c"
                strokeWidth="3"
              />
              <path
                d="M 30 155 Q 31 12 240 10"
                fill="none"
                stroke="#0284c7"
                strokeWidth="2.5"
              />
              <text x="110" y="173" fontSize="10" fill="#475569">
                False Positive Rate
              </text>
            </svg>
            <div className="mt-2 flex gap-5 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-600" />
                Stage 1 (98.65%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-600" />
                Stage 2 (99.98%)
              </span>
            </div>
          </div>

          {/* Confusion Matrix */}
          <div className="rounded-3xl border border-orange-200 bg-white/95 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Confusion Matrix Summary
              </h3>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                Acc: 96.40% / 99.15%
              </span>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs">
              <div />
              <div className="font-semibold text-slate-600">Pred: Normal</div>
              <div className="font-semibold text-slate-600">Pred: Leukemic</div>

              <div className="flex items-center justify-end pr-2 font-semibold text-slate-600">
                Actual: Normal
              </div>
              <div className="rounded-xl bg-emerald-100 p-4 font-bold text-emerald-800">
                True Negative
              </div>
              <div className="rounded-xl bg-rose-50 p-4 font-medium text-rose-700">
                False Positive
              </div>

              <div className="flex items-center justify-end pr-2 font-semibold text-slate-600">
                Actual: Leukemic
              </div>
              <div className="rounded-xl bg-rose-50 p-4 font-medium text-rose-700">
                False Negative
              </div>
              <div className="rounded-xl bg-emerald-100 p-4 font-bold text-emerald-800">
                True Positive
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
