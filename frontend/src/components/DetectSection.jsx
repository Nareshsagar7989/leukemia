import { useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  Image as ImageIcon,
  X,
  Loader2,
  Download,
  RefreshCw,
  History,
  AlertCircle,
  CheckCircle2,
  Layers,
} from "lucide-react";
import {
  downloadPredictionReport,
  fetchPredictionHistory,
  predictBatchImages,
  predictSingleImage,
} from "../services/api";
import {
  ConfidenceLineChart,
  DistributionPieChart,
  PredictionBarChart,
} from "./AnalyticsCharts";

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff"];

function isSupportedFile(file) {
  const name = file.name.toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext));
}

export default function DetectSection({ user, onOpenAuth }) {
  const [mode, setMode] = useState("single");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [singleResult, setSingleResult] = useState(null);
  const [batchResult, setBatchResult] = useState(null);
  const [historyItems, setHistoryItems] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  useEffect(() => {
    if (user && showHistory) {
      loadHistory();
    }
  }, [user, showHistory]);

  async function loadHistory() {
    try {
      const data = await fetchPredictionHistory(20);
      setHistoryItems(data.items || []);
    } catch {
      // ignore history fetch errors
    }
  }

  function handleFiles(fileList) {
    setError("");
    setSingleResult(null);
    setBatchResult(null);

    const files = Array.from(fileList || []);
    if (!files.length) return;

    const invalid = files.find((f) => !isSupportedFile(f));
    if (invalid) {
      setError(
        `Unsupported file "${invalid.name}". Supported formats: JPG, JPEG, PNG, BMP, TIF, TIFF.`
      );
      return;
    }

    const chosen = mode === "single" ? [files[0]] : files;
    previewUrls.forEach((url) => URL.revokeObjectURL(url));
    setSelectedFiles(chosen);
    setPreviewUrls(chosen.map((f) => URL.createObjectURL(f)));
  }

  function clearSelection() {
    previewUrls.forEach((url) => URL.revokeObjectURL(url));
    setSelectedFiles([]);
    setPreviewUrls([]);
    setSingleResult(null);
    setBatchResult(null);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleAnalyze() {
    if (!user) {
      onOpenAuth();
      return;
    }
    if (!selectedFiles.length) return;

    setLoading(true);
    setError("");
    try {
      if (mode === "single") {
        const res = await predictSingleImage(selectedFiles[0]);
        setSingleResult(res);
      } else {
        const res = await predictBatchImages(selectedFiles);
        setBatchResult(res);
      }
      if (showHistory) loadHistory();
    } catch (err) {
      setError(err.message || "Prediction failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDownloadPdf(predictionId) {
    try {
      const blob = await downloadPredictionReport(predictionId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `leukemia_report_${predictionId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Failed to download PDF report.");
    }
  }

  return (
    <section id="detect" className="border-b border-slate-800/70 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
              AI Screening
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              Detect Leukemia
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMode("single");
                clearSelection();
              }}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                mode === "single"
                  ? "bg-orange-500 text-white shadow-sm"
                  : "border border-orange-200 bg-white text-slate-700 hover:border-orange-400"
              }`}
            >
              Single Image
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("batch");
                clearSelection();
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                mode === "batch"
                  ? "bg-orange-500 text-white shadow-sm"
                  : "border border-orange-200 bg-white text-slate-700 hover:border-orange-400"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Batch Upload
            </button>
            {user && (
              <button
                type="button"
                onClick={() => setShowHistory((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-orange-400"
              >
                <History className="h-3.5 w-3.5 text-orange-600" />
                History
              </button>
            )}
          </div>
        </div>

        {/* Upload Card */}
        <div className="mt-8 rounded-3xl border border-orange-200 bg-white/95 p-6 shadow-sm sm:p-8">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handleFiles(e.dataTransfer.files);
            }}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
              dragActive
                ? "border-orange-500 bg-orange-50"
                : "border-orange-300 bg-orange-50/50 hover:border-orange-400"
            }`}
          >
            <UploadCloud className="h-12 w-12 text-orange-500" />
            <p className="mt-4 font-display text-lg font-semibold text-slate-900">
              {mode === "single"
                ? "Drag & drop a blood smear image here"
                : "Drag & drop multiple blood smear images here"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Supported formats: JPG, JPEG, PNG, BMP, TIF, TIFF
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.bmp,.tif,.tiff"
              multiple={mode === "batch"}
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-orange-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-orange-500"
            >
              <ImageIcon className="h-4 w-4 text-orange-500" />
              Browse Files
            </button>
          </div>

          {/* Selected Preview */}
          {selectedFiles.length > 0 && (
            <div className="mt-6 rounded-2xl border border-orange-200 bg-orange-50/60 p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-700">
                  Selected {selectedFiles.length} file
                  {selectedFiles.length > 1 ? "s" : ""}
                </p>
                <button
                  type="button"
                  onClick={clearSelection}
                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-500"
                >
                  <X className="h-3.5 w-3.5" />
                  Remove / Change
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {previewUrls.map((url, idx) => (
                  <div
                    key={url}
                    className="overflow-hidden rounded-xl border border-orange-200 bg-white"
                  >
                    <img
                      src={url}
                      alt={selectedFiles[idx]?.name || "Preview"}
                      className="h-32 w-full object-cover"
                    />
                    <p className="truncate px-2.5 py-1.5 text-[11px] text-slate-600">
                      {selectedFiles[idx]?.name}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleAnalyze}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:brightness-105 disabled:opacity-60"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loading
                    ? "Analyzing..."
                    : user
                    ? "Analyze Image"
                    : "Sign In to Analyze"}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
        </div>

        {/* Single Prediction Result */}
        {singleResult && (
          <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-cyan-400" />
                <h3 className="font-display text-xl font-bold text-white">
                  Prediction Results
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(singleResult.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF Report
                </button>
                <button
                  type="button"
                  onClick={clearSelection}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Analyze Another Image
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="grid gap-4 sm:grid-cols-2">
                {previewUrls[0] && (
                  <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
                    <img
                      src={previewUrls[0]}
                      alt="Uploaded blood smear"
                      className="h-52 w-full object-cover"
                    />
                    <p className="px-3 py-2 text-xs text-slate-400">
                      Uploaded Image ({singleResult.filename})
                    </p>
                  </div>
                )}

                {singleResult.gradcam_base64 && (
                  <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
                    <img
                      src={`data:image/png;base64,${singleResult.gradcam_base64}`}
                      alt="Grad-CAM heatmap overlay"
                      className="h-52 w-full object-cover"
                    />
                    <p className="px-3 py-2 text-xs text-cyan-300">
                      Grad-CAM Visualization
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-center space-y-4">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                  <p className="text-xs font-medium text-slate-400">
                    Stage 1 — Detection
                  </p>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span
                      className={`font-display text-2xl font-bold ${
                        singleResult.stage1_prediction === "Normal"
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }`}
                    >
                      {singleResult.stage1_prediction}
                    </span>
                    {typeof singleResult.stage1_confidence === "number" && (
                      <span className="text-sm font-semibold text-slate-200">
                        {(singleResult.stage1_confidence * 100).toFixed(2)}%
                        confidence
                      </span>
                    )}
                  </div>
                </div>

                {singleResult.subtype_prediction && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                    <p className="text-xs font-medium text-slate-400">
                      Stage 2 — Sub-type Classification
                    </p>
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="font-display text-2xl font-bold text-amber-300">
                        {singleResult.subtype_prediction}
                      </span>
                      {typeof singleResult.subtype_confidence === "number" && (
                        <span className="text-sm font-semibold text-slate-200">
                          {(singleResult.subtype_confidence * 100).toFixed(2)}%
                          confidence
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6">
              <PredictionBarChart result={singleResult} />
            </div>
          </div>
        )}

        {/* Batch Prediction Result */}
        {batchResult && (
          <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Batch Results ({batchResult.total} images)
                </h3>
                <p className="text-xs text-slate-400">
                  Normal: {batchResult.normal_count} | Leukemic:{" "}
                  {batchResult.leukemic_count}
                </p>
              </div>
              <button
                type="button"
                onClick={clearSelection}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Analyze Another Batch
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="border-b border-slate-800 text-slate-400">
                  <tr>
                    <th className="py-2.5 pr-4">Filename</th>
                    <th className="py-2.5 pr-4">Stage 1</th>
                    <th className="py-2.5 pr-4">Confidence</th>
                    <th className="py-2.5 pr-4">Sub-type</th>
                    <th className="py-2.5">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {batchResult.results.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 font-medium text-white">
                        {item.filename}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={
                            item.stage1_prediction === "Normal"
                              ? "text-emerald-400"
                              : "text-rose-400"
                          }
                        >
                          {item.stage1_prediction}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        {(item.stage1_confidence * 100).toFixed(2)}%
                      </td>
                      <td className="py-3 pr-4">
                        {item.subtype_prediction || "—"}
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(item.id)}
                          className="text-cyan-400 hover:underline"
                        >
                          PDF
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <DistributionPieChart
                items={batchResult.results}
                title="Batch Distribution (Pie Chart)"
              />
              <ConfidenceLineChart items={batchResult.results} />
            </div>
          </div>
        )}

        {/* Prediction History */}
        {user && showHistory && (
          <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
            <h3 className="font-display text-lg font-bold text-white">
              Recent Prediction History
            </h3>
            {historyItems.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">
                No predictions recorded yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="border-b border-slate-800 text-slate-400">
                    <tr>
                      <th className="py-2 pr-4">Filename</th>
                      <th className="py-2 pr-4">Stage 1</th>
                      <th className="py-2 pr-4">Sub-type</th>
                      <th className="py-2 pr-4">Date</th>
                      <th className="py-2">Report</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {historyItems.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2.5 pr-4 text-white">
                          {item.filename}
                        </td>
                        <td className="py-2.5 pr-4">
                          {item.stage1_prediction} (
                          {(item.stage1_confidence * 100).toFixed(1)}%)
                        </td>
                        <td className="py-2.5 pr-4">
                          {item.subtype_prediction || "—"}
                        </td>
                        <td className="py-2.5 pr-4 text-slate-400">
                          {new Date(item.created_at).toLocaleString()}
                        </td>
                        <td className="py-2.5">
                          <button
                            type="button"
                            onClick={() => handleDownloadPdf(item.id)}
                            className="text-cyan-400 hover:underline"
                          >
                            PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
