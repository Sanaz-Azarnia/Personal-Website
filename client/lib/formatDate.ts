export function formatDate(date: string | Date) {
  const d = new Date(date);
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0"); // ماه عددی
  const year = d.getUTCFullYear();
  return `${year}/${month}/${day}`; // فرمت 2026/10/11
}