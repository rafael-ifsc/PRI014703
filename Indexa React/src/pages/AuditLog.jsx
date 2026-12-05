// Sprint 4 - Trilha de auditoria / Sprint 6 - Relatório de auditoria
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { logsAPI } from "../services/api";
import { downloadCSV, formatDateTime } from "../utils/helpers";
import "./Reports.css";

const ACTIONS = ["CRIAR", "LER", "ALTERAR", "EXCLUIR", "RELATORIO"];
const ENTITY_LABELS = { paciente: "Paciente", prontuario: "Prontuário", relatorio: "Relatório" };

export default function AuditLog() {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState("Todas");
  const [search, setSearch] = useState("");

  useEffect(() => {
    logsAPI
      .getAll()
      .then((data) => {
        setLogs(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Erro ao carregar auditoria:", error);
        alert("Erro ao carregar a trilha de auditoria");
        setLoading(false);
      });
  }, []);

  const term = search.trim().toLowerCase();
  const filtered = logs.filter(
    (l) =>
      (actionFilter === "Todas" || l.action === actionFilter) &&
      (!term ||
        (l.description || "").toLowerCase().includes(term) ||
        (l.user || "").toLowerCase().includes(term)),
  );

  const exportCSV = () =>
    downloadCSV(
      `indexa-auditoria-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Data/hora (servidor)", "Ação", "Entidade", "ID do registro", "Descrição", "Usuário"],
      filtered.map((l) => [
        l.id, formatDateTime(l.timestamp), l.action, ENTITY_LABELS[l.entity] || l.entity,
        l.entityId || "", l.description, l.user,
      ]),
    );

  if (loading) return <div className="loading">Carregando auditoria...</div>;

  return (
    <div className="report-page">
      <div className="report-topbar">
        <button className="report-back" onClick={() => navigate("/")}>
          ← Voltar
        </button>
        <h1>Trilha de Auditoria</h1>
        <div className="report-actions">
          <button className="report-btn" onClick={exportCSV} disabled={filtered.length === 0}>
            Exportar (CSV)
          </button>
        </div>
      </div>

      <div className="report-filters">
        <label>
          Ação
          <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}>
            <option value="Todas">Todas</option>
            {ACTIONS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <input
          type="text"
          placeholder="Buscar na descrição ou usuário..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="filter-count">{filtered.length} registro(s)</span>
      </div>

      <section className="chart-card">
        <p className="chart-desc">
          Registros imutáveis: o horário é gravado pelo servidor e a API não permite alterar nem
          excluir logs.
        </p>
        <div className="table-wrap">
          <table className="report-table">
            <thead>
              <tr>
                <th>Data/hora</th>
                <th>Ação</th>
                <th>Entidade</th>
                <th>Descrição</th>
                <th>Usuário</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id}>
                  <td className="nowrap">{formatDateTime(l.timestamp)}</td>
                  <td>
                    <span className={`action-tag action-${l.action.toLowerCase()}`}>{l.action}</span>
                  </td>
                  <td>{ENTITY_LABELS[l.entity] || l.entity}</td>
                  <td>{l.description}</td>
                  <td>{l.user}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="5" className="chart-empty">
                    Nenhum registro de auditoria encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
