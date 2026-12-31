/* Written by hand so the server and every browser print the same text (Indian time) */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ist = (iso: string) => new Date(Date.parse(iso) + 330 * 60_000);
export const day = (iso: string) => { const d = ist(iso); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
export const shortDay = (iso: string) => day(iso).slice(0, -5);
export const dayTime = (iso: string) => { const d = ist(iso); const h = d.getUTCHours(); return `${day(iso)}, ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };
/** "2026-12-30", the Indian calendar day */
export const dateKey = (iso: string) => ist(iso).toISOString().slice(0, 10);
