import { SizeChartKind } from "@/lib/sizing";

interface SizeChartTableProps {
  kind: SizeChartKind;
  compact?: boolean;
}

const APPAREL_ROWS = [
  { size: "XS", chest: "36-38", length: "27.0", shoulder: "17.5" },
  { size: "S", chest: "38-40", length: "28.0", shoulder: "18.5" },
  { size: "M", chest: "40-42", length: "29.0", shoulder: "19.5" },
  { size: "L", chest: "42-44", length: "30.0", shoulder: "20.5" },
  { size: "XL", chest: "44-46", length: "31.0", shoulder: "21.5" },
  { size: "XXL", chest: "46-48", length: "32.0", shoulder: "22.5" },
] as const;

const WAIST_ROWS = [
  { size: "28", waist: "28", hip: "37.0", length: "39.5" },
  { size: "30", waist: "30", hip: "39.0", length: "40.5" },
  { size: "32", waist: "32", hip: "41.0", length: "41.5" },
  { size: "34", waist: "34", hip: "43.0", length: "42.0" },
  { size: "36", waist: "36", hip: "45.0", length: "42.5" },
  { size: "38", waist: "38", hip: "47.0", length: "43.0" },
] as const;

export default function SizeChartTable({
  kind,
  compact = false,
}: SizeChartTableProps) {
  if (!kind) return null;

  return (
    <div
      className={
        compact
          ? "p-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-700 flex flex-col gap-2"
          : "mt-3 p-3.5 bg-white rounded-xl border border-zinc-200/80 text-xs text-zinc-700 shadow-xs animate-in fade-in duration-200"
      }
    >
      <p className="font-bold text-black uppercase tracking-wider text-[11px] font-nippo">
        {kind === "waist"
          ? "Waist & Silhouette Guide (Inches)"
          : "Apparel Fit & Sizing (Inches)"}
      </p>
      <p className="text-[11px] text-zinc-500 mt-1 mb-2 leading-relaxed">
        {kind === "waist"
          ? "Regular Fit: clean tailored straight leg · Baggy Fit: wide relaxed leg & seat."
          : "Regular Fit: classic tailored drape · Baggy Fit: drop-shoulder cut (+1.5–2\" ease)."}
      </p>

      {kind === "apparel" ? (
        <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-mono border-t border-zinc-100 pt-2">
          <span className="font-bold text-black">Size</span>
          <span className="font-bold text-black">Chest</span>
          <span className="font-bold text-black">Length</span>
          <span className="font-bold text-black">Shoulder</span>
          {APPAREL_ROWS.map((row) => (
            <div key={row.size} className="contents">
              <span className="text-zinc-500 font-bold">{row.size}</span>
              <span>{row.chest}</span>
              <span>{row.length}</span>
              <span>{row.shoulder}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-mono border-t border-zinc-100 pt-2">
          <span className="font-bold text-black">Size</span>
          <span className="font-bold text-black">Waist</span>
          <span className="font-bold text-black">Hip</span>
          <span className="font-bold text-black">Length</span>
          {WAIST_ROWS.map((row) => (
            <div key={row.size} className="contents">
              <span className="text-zinc-500 font-bold">{row.size}</span>
              <span>{row.waist}</span>
              <span>{row.hip}</span>
              <span>{row.length}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
