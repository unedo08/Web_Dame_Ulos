export function formatStatusLabel(status) {
  if (status == null) return "-";

  const normalized = String(status).trim().toLocaleLowerCase("id-ID");
  if (!normalized) return "-";
  if (normalized === "selesai") return "Done";

  return normalized.charAt(0).toLocaleUpperCase("id-ID") + normalized.slice(1);
}
