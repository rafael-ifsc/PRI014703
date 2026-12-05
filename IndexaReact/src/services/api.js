import seedData from "../../db.json";

const ENV_API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "");
const API_URL = ENV_API_URL || (import.meta.env.DEV ? "http://localhost:3001" : null);
const USE_LOCAL_STORAGE = !API_URL;
const STORAGE_KEY = "indexa.demo.db.v1";

const clone = (value) => JSON.parse(JSON.stringify(value));

const loadLocalDB = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.patients) && Array.isArray(parsed.records)) {
        return {
          patients: parsed.patients,
          records: parsed.records,
          logs: Array.isArray(parsed.logs) ? parsed.logs : [],
        };
      }
    }
  } catch (error) {
    console.warn("Falha ao ler banco local, restaurando dados iniciais:", error);
  }

  const initial = clone({
    patients: seedData.patients || [],
    records: seedData.records || [],
    logs: seedData.logs || [],
  });
  saveLocalDB(initial);
  return initial;
};

const saveLocalDB = (db) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

const nextId = (items) => {
  const max = items.reduce((acc, item) => {
    const num = Number(item.id);
    return Number.isFinite(num) && num > acc ? num : acc;
  }, 0);
  return max + 1;
};

const localRequest = async (method, path, data = null) => {
  const db = loadLocalDB();
  const now = new Date().toISOString();
  const [pathname, queryString = ""] = path.split("?");
  const params = new URLSearchParams(queryString);
  const segments = pathname.split("/").filter(Boolean);
  const resource = segments[0];
  const idParam = segments[1];

  if (!["patients", "records", "logs"].includes(resource)) {
    throw new Error(`HTTP 404: Recurso não encontrado (${resource})`);
  }

  if (resource === "logs" && (method === "PUT" || method === "PATCH" || method === "DELETE")) {
    throw new Error("HTTP 403: Logs de auditoria são imutáveis");
  }

  const collection = db[resource];

  if (method === "GET") {
    if (idParam !== undefined) {
      const found = collection.find((item) => String(item.id) === String(idParam));
      if (!found) {
        throw new Error("HTTP 404: Not Found");
      }
      return clone(found);
    }

    let result = [...collection];

    if (resource === "records" && params.has("patientId")) {
      const targetPatientId = params.get("patientId");
      result = result.filter((item) => String(item.patientId) === String(targetPatientId));
    }

    const sortField = params.get("_sort");
    const sortOrder = (params.get("_order") || "asc").toLowerCase();
    if (sortField) {
      result.sort((a, b) => {
        const av = a[sortField];
        const bv = b[sortField];
        if (av === bv) return 0;
        const cmp = av > bv ? 1 : -1;
        return sortOrder === "desc" ? -cmp : cmp;
      });
    }

    return clone(result);
  }

  if (method === "POST") {
    const record = {
      ...clone(data || {}),
      id: nextId(collection),
      createdAt: now,
    };
    if (resource === "logs") {
      record.timestamp = now;
    }
    collection.push(record);
    saveLocalDB(db);
    return clone(record);
  }

  const index = collection.findIndex((item) => String(item.id) === String(idParam));
  if (index === -1) {
    throw new Error("HTTP 404: Not Found");
  }

  if (method === "PUT") {
    const existing = collection[index];
    const updated = {
      ...clone(data || {}),
      id: existing.id,
      createdAt: data?.createdAt ?? existing.createdAt,
      updatedAt: now,
    };
    collection[index] = updated;
    saveLocalDB(db);
    return clone(updated);
  }

  if (method === "PATCH") {
    const existing = collection[index];
    const updated = {
      ...existing,
      ...clone(data || {}),
      id: existing.id,
      updatedAt: now,
    };
    collection[index] = updated;
    saveLocalDB(db);
    return clone(updated);
  }

  if (method === "DELETE") {
    collection.splice(index, 1);
    saveLocalDB(db);
    return { success: true };
  }

  throw new Error(`HTTP 405: Método não suportado (${method})`);
};

const request = async (method, path, data = null) => {
  if (USE_LOCAL_STORAGE) {
    return localRequest(method, path, data);
  }

  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  const res = await fetch(`${API_URL}${path}`, options);

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  }

  // DELETE retorna status 200 ou 204, sem body
  if (method === "DELETE") {
    return { success: true };
  }

  if (res.status === 204) {
    return null;
  }

  return await res.json();
};

export const patientsAPI = {
  getAll: () => request("GET", "/patients"),
  getById: (id) => request("GET", `/patients/${id}`),
  create: (data) => request("POST", "/patients", data),
  update: (id, data) => request("PUT", `/patients/${id}`, data),
  patch: (id, data) => request("PATCH", `/patients/${id}`, data),
  delete: (id) => request("DELETE", `/patients/${id}`),
};

export const recordsAPI = {
  getAll: () => request("GET", "/records"),
  getById: (id) => request("GET", `/records/${id}`),
  getByPatient: (patientId) =>
    request("GET", `/records?patientId=${patientId}`),
  create: (data) => request("POST", "/records", data),
  update: (id, data) => request("PUT", `/records/${id}`, data),
  delete: (id) => request("DELETE", `/records/${id}`),
};

// Sprint 4 - Trilha de auditoria (somente leitura e inclusão; o servidor
// bloqueia alteração/exclusão e grava o horário do servidor em "timestamp")
export const logsAPI = {
  getAll: () => request("GET", "/logs?_sort=id&_order=desc"),
  create: (data) => request("POST", "/logs", data),
};

/**
 * Registra uma ação na trilha de auditoria.
 * Falhas no log não interrompem o fluxo principal do usuário.
 * @param {"CRIAR"|"LER"|"ALTERAR"|"EXCLUIR"|"RELATORIO"} action
 * @param {"paciente"|"prontuario"|"relatorio"} entity
 */
export const logAction = async (action, entity, entityId, description) => {
  try {
    await logsAPI.create({
      action,
      entity,
      entityId: entityId != null ? String(entityId) : null,
      description,
      user: localStorage.getItem("indexa.doctor") || "Usuário do sistema",
    });
  } catch (error) {
    console.error("Falha ao registrar log de auditoria:", error);
  }
};
