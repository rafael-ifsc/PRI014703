// Sprint 6 - Relatório do paciente (prontuário completo para impressão / PDF)
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { logAction, patientsAPI, recordsAPI } from "../services/api";
import { formatDateTime, getRecordDate, formatDate, sortRecordsDesc } from "../utils/helpers";
import "./Reports.css";

export default function PatientReport() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [order, setOrder] = useState("desc");
  const [generatedAt] = useState(new Date());
  const logged = useRef(null);

  useEffect(() => {
    Promise.all([patientsAPI.getById(id), recordsAPI.getByPatient(id)])
      .then(([p, r]) => {
        setPatient(p);
        setRecords(sortRecordsDesc(r));
        if (logged.current !== id) {
          logged.current = id;
          logAction("RELATORIO", "paciente", id, `Relatório completo de "${p.name}" gerado`);
        }
      })
      .catch((error) => {
        console.error("Erro ao gerar relatório:", error);
        alert("Erro ao gerar relatório do paciente");
        navigate(`/patient/${id}`);
      });
  }, [id, navigate]);

  if (!patient) return <div className="loading">Gerando relatório...</div>;

  const list = order === "desc" ? records : [...records].reverse();
  const doctors = [...new Set(records.map((r) => r.doctor))];

  return (
    <div className="print-page">
      <div className="print-toolbar no-print">
        <button className="report-back dark" onClick={() => navigate(`/patient/${id}`)}>
          ← Voltar
        </button>
        <label>
          Ordem
          <select value={order} onChange={(e) => setOrder(e.target.value)}>
            <option value="desc">Mais recente primeiro</option>
            <option value="asc">Mais antigo primeiro</option>
          </select>
        </label>
        <button className="report-btn primary" onClick={() => window.print()}>
          Imprimir / Salvar PDF
        </button>
      </div>

      <article className="print-sheet">
        <header className="print-header">
          <img src="/indexaIcon.png" alt="Indexa" width="56" height="56" />
          <div>
            <h1>Relatório de Prontuário Eletrônico</h1>
            <p>Indexa · Prontuários estruturados pelo método SOAP</p>
          </div>
        </header>

        <section className="print-block">
          <h2>Identificação do paciente</h2>
          <dl className="print-grid">
            <div><dt>Nome</dt><dd>{patient.name}</dd></div>
            <div><dt>Idade</dt><dd>{patient.age} anos</dd></div>
            <div><dt>Gênero</dt><dd>{patient.gender}</dd></div>
            <div><dt>Telefone</dt><dd>{patient.phone}</dd></div>
            <div><dt>Início do tratamento</dt><dd>{patient.yearStart}</dd></div>
            <div><dt>Última visita</dt><dd>{patient.lastVisit || "—"}</dd></div>
            <div><dt>Total de atendimentos</dt><dd>{records.length}</dd></div>
            <div><dt>Profissionais</dt><dd>{doctors.join("; ") || "—"}</dd></div>
          </dl>
        </section>

        <section className="print-block">
          <h2>Histórico de atendimentos</h2>
          {list.length === 0 && <p>Nenhum prontuário registrado para este paciente.</p>}
          {list.map((r, i) => (
            <div key={r.id} className="print-record">
              <div className="print-record-head">
                <strong>
                  Atendimento {order === "desc" ? records.length - i : i + 1} ·{" "}
                  {r.date || formatDate(getRecordDate(r))}
                </strong>
                <span>{r.doctor}</span>
              </div>
              <dl>
                <dt>S · Subjetivo</dt>
                <dd>{r.subjective}</dd>
                <dt>O · Objetivo</dt>
                <dd>{r.objective || "Não informado"}</dd>
                <dt>A · Avaliação</dt>
                <dd>{r.assessment}</dd>
                <dt>P · Plano</dt>
                <dd>{r.plan || "Não informado"}</dd>
              </dl>
            </div>
          ))}
        </section>

        <footer className="print-footer">
          <div className="signature">
            <span />
            Assinatura e carimbo do profissional responsável
          </div>
          <p>
            Documento gerado em {formatDateTime(generatedAt)} pelo sistema Indexa. Contém dados
            pessoais sensíveis protegidos pela LGPD (Lei 13.709/2018) — uso restrito ao
            atendimento do paciente.
          </p>
        </footer>
      </article>
    </div>
  );
}
