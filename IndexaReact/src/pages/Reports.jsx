// Sprint 5 - Relatórios e indicadores (dashboard analítico)
// Sprint 6 - Exportação de dados (CSV)
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart, ColumnChart } from "../components/Charts";
import { logAction, patientsAPI, recordsAPI } from "../services/api";
import {
  AGE_RANGES,
  downloadCSV,
  formatDate,
  GENDERS,
  getAgeRange,
  getRecordDate,
  sortRecordsDesc,
} from "../utils/helpers";
import "./Reports.css";

const PERIODS = [
  { value: "all", label: "Todo o período" },
  { value: "30", label: "Últimos 30 dias" },
  { value: "90", label: "Últimos 90 dias" },
  { value: "year", label: "Este ano" },
];

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const countBy = (items, keyFn) => {
  const map = new Map();
  items.forEach((item) => {
    const key = keyFn(item);
    map.set(key, (map.get(key) || 0) + 1);
  });
  return map;
};

/** Extrai o código CID-10 do texto da avaliação (ex: "CID-10: G44.2") */
const extractCID = (text = "") => {
  const m = text.match(/CID(?:-10)?\s*:?\s*([A-Z]\d{2}(?:\.\d{1,2})?)/i);
  return m ? m[1].toUpperCase() : null;
};

export default function Reports() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("all");
  const logged = useRef(false);

  useEffect(() => {
    Promise.all([patientsAPI.getAll(), recordsAPI.getAll()])
      .then(([p, r]) => {
        setPatients(p);
        setRecords(r);
        setLoading(false);
        if (!logged.current) {
          logged.current = true;
          logAction("RELATORIO", "relatorio", null, "Relatório de indicadores visualizado");
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar relatórios:", error);
        alert("Erro ao carregar dados dos relatórios");
        setLoading(false);
      });
  }, []);

  // Prontuários dentro do período selecionado
  const periodRecords = useMemo(() => {
    if (period === "all") return records;
    const now = new Date();
    const start =
      period === "year"
        ? new Date(now.getFullYear(), 0, 1)
        : new Date(now.getTime() - Number(period) * 24 * 60 * 60 * 1000);
    return records.filter((r) => getRecordDate(r) >= start);
  }, [records, period]);

  const stats = useMemo(() => {
    const patientIdsWithRecords = new Set(records.map((r) => String(r.patientId)));
    const attended = new Set(periodRecords.map((r) => String(r.patientId)));

    // Atendimentos por mês (últimos 6 meses)
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: `${MONTHS[d.getMonth()]}/${String(d.getFullYear()).slice(2)}`, value: 0 });
    }
    records.forEach((r) => {
      const d = getRecordDate(r);
      const slot = months.find((m) => m.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (slot) slot.value += 1;
    });

    const byDoctor = [...countBy(periodRecords, (r) => r.doctor || "Não informado")]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);

    const byGender = GENDERS.map((g) => ({
      label: g,
      value: patients.filter((p) => p.gender === g).length,
    }));

    const byAge = AGE_RANGES.map((r) => ({
      label: `${r.label} anos`,
      value: patients.filter((p) => getAgeRange(p.age) === r.label).length,
    }));

    const byCID = [...countBy(periodRecords.filter((r) => extractCID(r.assessment)), (r) => extractCID(r.assessment))]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);

    const ages = patients.map((p) => Number(p.age)).filter((a) => !Number.isNaN(a));

    return {
      totalPatients: patients.length,
      totalRecords: periodRecords.length,
      attendedPatients: attended.size,
      withoutRecords: patients.filter((p) => !patientIdsWithRecords.has(String(p.id))).length,
      avgPerPatient: patients.length ? (records.length / patients.length).toFixed(1).replace(".", ",") : "0",
      avgAge: ages.length ? Math.round(ages.reduce((s, a) => s + a, 0) / ages.length) : 0,
      months,
      byDoctor,
      byGender,
      byAge,
      byCID,
    };
  }, [patients, records, periodRecords]);

  const patientName = (id) => patients.find((p) => String(p.id) === String(id))?.name || "—";

  const exportPatients = () => {
    const counts = countBy(records, (r) => String(r.patientId));
    downloadCSV(
      `indexa-pacientes-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Nome", "Idade", "Faixa etária", "Gênero", "Telefone", "Ano de início", "Última visita", "Nº de prontuários"],
      patients.map((p) => [
        p.id, p.name, p.age, getAgeRange(p.age), p.gender, p.phone, p.yearStart,
        p.lastVisit || "", counts.get(String(p.id)) || 0,
      ]),
    );
    logAction("RELATORIO", "relatorio", null, "Exportação CSV de pacientes");
  };

  const exportRecords = () => {
    downloadCSV(
      `indexa-prontuarios-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Data", "Paciente", "Médico", "Subjetivo", "Objetivo", "Avaliação", "CID-10", "Plano", "Status"],
      sortRecordsDesc(periodRecords).map((r) => [
        r.id, r.date || formatDate(getRecordDate(r)), patientName(r.patientId), r.doctor,
        r.subjective, r.objective, r.assessment, extractCID(r.assessment) || "", r.plan, r.status,
      ]),
    );
    logAction("RELATORIO", "relatorio", null, "Exportação CSV de prontuários");
  };

  if (loading) return <div className="loading">Carregando relatórios...</div>;

  const periodLabel = PERIODS.find((p) => p.value === period).label;

  return (
    <div className="report-page">
      <div className="report-topbar">
        <button className="report-back" onClick={() => navigate("/")}>
          ← Voltar
        </button>
        <h1>Relatórios e Indicadores</h1>
        <div className="report-actions">
          <button className="report-btn" onClick={exportPatients}>
            Exportar pacientes (CSV)
          </button>
          <button className="report-btn" onClick={exportRecords}>
            Exportar prontuários (CSV)
          </button>
        </div>
      </div>

      <div className="report-filters">
        <label>
          Período dos atendimentos
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            {PERIODS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section className="kpi-grid">
        <div className="kpi">
          <span className="kpi-label">Pacientes cadastrados</span>
          <strong>{stats.totalPatients}</strong>
          <span className="kpi-sub">idade média {stats.avgAge} anos</span>
        </div>
        <div className="kpi">
          <span className="kpi-label">Atendimentos</span>
          <strong>{stats.totalRecords}</strong>
          <span className="kpi-sub">{periodLabel.toLowerCase()}</span>
        </div>
        <div className="kpi">
          <span className="kpi-label">Pacientes atendidos</span>
          <strong>{stats.attendedPatients}</strong>
          <span className="kpi-sub">{periodLabel.toLowerCase()}</span>
        </div>
        <div className="kpi">
          <span className="kpi-label">Prontuários por paciente</span>
          <strong>{stats.avgPerPatient}</strong>
          <span className="kpi-sub">média geral</span>
        </div>
        <div className="kpi">
          <span className="kpi-label">Sem nenhum atendimento</span>
          <strong>{stats.withoutRecords}</strong>
          <span className="kpi-sub">pacientes</span>
        </div>
      </section>

      <section className="chart-grid">
        <div className="chart-card chart-wide">
          <h2>Atendimentos por mês</h2>
          <p className="chart-desc">Últimos 6 meses</p>
          <ColumnChart data={stats.months} />
        </div>

        <div className="chart-card">
          <h2>Atendimentos por médico</h2>
          <p className="chart-desc">{periodLabel}</p>
          <BarChart data={stats.byDoctor} />
        </div>

        <div className="chart-card">
          <h2>Diagnósticos mais frequentes (CID-10)</h2>
          <p className="chart-desc">{periodLabel} · extraído do campo Avaliação</p>
          <BarChart data={stats.byCID} />
        </div>

        <div className="chart-card">
          <h2>Pacientes por gênero</h2>
          <p className="chart-desc">Todos os pacientes cadastrados</p>
          <BarChart data={stats.byGender} />
        </div>

        <div className="chart-card">
          <h2>Pacientes por faixa etária</h2>
          <p className="chart-desc">Todos os pacientes cadastrados</p>
          <BarChart data={stats.byAge} />
        </div>
      </section>

      <section className="chart-card">
        <h2>Últimos atendimentos</h2>
        <p className="chart-desc">{periodLabel}</p>
        <div className="table-wrap">
          <table className="report-table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Paciente</th>
                <th>Médico</th>
                <th>Avaliação</th>
              </tr>
            </thead>
            <tbody>
              {sortRecordsDesc(periodRecords)
                .slice(0, 10)
                .map((r) => (
                  <tr key={r.id} className="clickable" onClick={() => navigate(`/record/${r.id}`)}>
                    <td>{r.date || formatDate(getRecordDate(r))}</td>
                    <td>{patientName(r.patientId)}</td>
                    <td>{r.doctor}</td>
                    <td>{r.assessment}</td>
                  </tr>
                ))}
              {periodRecords.length === 0 && (
                <tr>
                  <td colSpan="4" className="chart-empty">
                    Nenhum atendimento no período.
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
