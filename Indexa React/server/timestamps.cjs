// Middleware do json-server (Sprint 4 - Trilha de auditoria)
// Garante que datas de criação/alteração e o horário dos logs de auditoria
// venham do relógio do SERVIDOR, e não do computador do usuário.
module.exports = (req, res, next) => {
  const now = new Date().toISOString();

  if (req.body && typeof req.body === "object") {
    if (req.method === "POST") {
      req.body.createdAt = now;
      if (req.path.startsWith("/logs")) {
        req.body.timestamp = now;
      }
    }
    if (req.method === "PUT" || req.method === "PATCH") {
      // Logs de auditoria são imutáveis
      if (req.path.startsWith("/logs")) {
        return res.status(403).json({ error: "Logs de auditoria não podem ser alterados" });
      }
      req.body.updatedAt = now;
    }
  }

  if (req.method === "DELETE" && req.path.startsWith("/logs")) {
    return res.status(403).json({ error: "Logs de auditoria não podem ser excluídos" });
  }

  next();
};
