import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

/** Success or error banner shown above auth forms. */
export function Notice({
  tone,
  children,
}: {
  tone: "success" | "error";
  children: ReactNode;
}) {
  const success = tone === "success";
  const Icon = success ? CircleCheck : CircleAlert;
  return (
    <div
      role={success ? "status" : "alert"}
      className={`flex items-start gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
        success ? "bg-aqua-50 text-aqua-700" : "bg-coral-100 text-coral-700"
      }`}
    >
      <Icon aria-hidden="true" className="mt-px size-5 shrink-0" />
      <p>{children}</p>
    </div>
  );
}
