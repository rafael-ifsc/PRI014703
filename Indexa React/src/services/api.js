const API_URL = "http://localhost:3001";

const request = async (method, path, data = null) => {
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
