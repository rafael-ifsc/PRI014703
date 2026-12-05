// Funções utilitárias compartilhadas entre as páginas

export const NOT_INFORMED = "Não informado";
export const GENDERS = ["Masculino", "Feminino", "Outro"];

/** Iniciais do nome para o avatar (ex: "Maria Silva" -> "MS") */
export const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0].toUpperCase())
    .join("")
    .substring(0, 2);

/**
 * Data/hora de um prontuário como objeto Date.
 * Usa createdAt (gravado pelo servidor); para registros antigos,
 * converte o campo "date" no formato dd/mm/aaaa.
 */
export const getRecordDate = (record) => {
  if (record.createdAt) return new Date(record.createdAt);
  if (record.date) {
    const [d, m, y] = record.date.split("/").map(Number);
    if (d && m && y) return new Date(y, m - 1, d);
  }
  return new Date(0);
};

/** Ordena prontuários do mais recente para o mais antigo */
export const sortRecordsDesc = (records) =>
  [...records].sort((a, b) => getRecordDate(b) - getRecordDate(a));

/** dd/mm/aaaa (pt-BR) a partir de Date ou ISO */
export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("pt-BR") : "";

/** dd/mm/aaaa hh:mm:ss (pt-BR) */
export const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString("pt-BR") : "";

/** Converte "dd/mm/aaaa" em Date (para ordenar a "Última visita") */
export const parseBRDate = (str) => {
  if (!str) return null;
  const [d, m, y] = str.split("/").map(Number);
  return d && m && y ? new Date(y, m - 1, d) : null;
};

/** Faixas etárias usadas nos relatórios */
export const AGE_RANGES = [
  { label: "0–12", min: 0, max: 12 },
  { label: "13–17", min: 13, max: 17 },
  { label: "18–29", min: 18, max: 29 },
  { label: "30–44", min: 30, max: 44 },
  { label: "45–59", min: 45, max: 59 },
  { label: "60+", min: 60, max: 150 },
];

export const getAgeRange = (age) =>
  AGE_RANGES.find((r) => age >= r.min && age <= r.max)?.label ?? "—";

/** Gera e baixa um arquivo CSV (separador ";" para abrir direto no Excel pt-BR) */
export const downloadCSV = (filename, headers, rows) => {
  const escape = (v) => {
    const s = v == null ? "" : String(v);
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const content = [headers, ...rows].map((r) => r.map(escape).join(";")).join("\r\n");
  // BOM para o Excel reconhecer acentos (UTF-8)
  const blob = new Blob(["﻿" + content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
