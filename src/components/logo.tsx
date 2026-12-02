import { Camera } from "lucide-react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-md ${light ? "bg-white text-blue-700" : "bg-blue-700 text-white"}`}
      >
        <Camera className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className={`text-base font-semibold tracking-tight ${light ? "text-white" : "text-slate-900"}`}>
        PhotoPadi
      </span>
    </span>
  );
}
