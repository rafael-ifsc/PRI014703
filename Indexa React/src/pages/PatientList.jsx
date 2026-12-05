import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { patientsAPI } from "../services/api";
import { GENDERS, getInitials, parseBRDate } from "../utils/helpers";
import "./PatientList.css";

export default function PatientList() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [genderFilter, setGenderFilter] = useState("Todos");
  const [sortBy, setSortBy] = useState("name");

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = () => {
    setLoading(true);
    patientsAPI
      .getAll()
      .then((data) => {
        setPatients(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Erro ao carregar pacientes:", error);
        alert("❌ Erro ao carregar lista de pacientes");
        setLoading(false);
      });
  };

  // Busca por nome ou telefone (ignora acentos e maiúsculas), filtro por gênero e ordenação
  const normalize = (s = "") =>
    s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const term = normalize(searchTerm.trim());
  const termDigits = searchTerm.replace(/\D/g, "");

  const filteredPatients = patients
    .filter((patient) => {
      const matchesText =
        !term ||
        normalize(patient.name).includes(term) ||
        (termDigits.length > 0 &&
          String(patient.phone).replace(/\D/g, "").includes(termDigits));
      const matchesGender = genderFilter === "Todos" || patient.gender === genderFilter;
      return matchesText && matchesGender;
    })
    .sort((a, b) => {
      if (sortBy === "lastVisit") {
        return (parseBRDate(b.lastVisit) || 0) - (parseBRDate(a.lastVisit) || 0);
      }
      if (sortBy === "recent") return b.id - a.id;
      return a.name.localeCompare(b.name, "pt-BR");
    });

  const handlePatientClick = (id) => {
    navigate(`/patient/${id}`);
  };

  const handleNewPatient = () => {
    navigate("/patient/new");
  };

  if (loading) {
    return <div className="loading">Carregando pacientes...</div>;
  }

  return (
    <div className="patient-list-page">
      <div className="header">
        <div className="header-text">
          <div>
            <img src="/indexaIcon.png" alt="logo indexa" width="80px" />
            <h1>Indexa - Prontuários SOAP </h1>
            <p className="subtitle">Gerenciamento de Pacientes e Prontuários</p>
          </div>
        </div>
        <div className="header-buttons">
          <button className="btn-about" onClick={() => navigate("/about")}>
            Sobre
          </button>
          <button className="btn-about" onClick={() => navigate("/reports")}>
            Relatórios
          </button>
          <button className="btn-about" onClick={() => navigate("/audit")}>
            Auditoria
          </button>
          <button className="btn-new-patient" onClick={handleNewPatient}>
            Novo Paciente
          </button>
        </div>
      </div>
      <div className="search-section">
        <input
          type="text"
          placeholder="Buscar paciente por nome ou telefone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <div className="filters-row">
          <label>
            Gênero
            <select value={genderFilter} onChange={(e) => setGenderFilter(e.target.value)}>
              <option value="Todos">Todos</option>
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>
          <label>
            Ordenar por
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="name">Nome (A–Z)</option>
              <option value="lastVisit">Última visita</option>
              <option value="recent">Cadastro mais recente</option>
            </select>
          </label>
        </div>
        <div className="stats">
          <span className="stat-badge">
            {filteredPatients.length} paciente(s)
          </span>
        </div>
      </div>

      <div className="patients-container">
        {filteredPatients.length === 0 ? (
          <div className="no-patients">
            <p>😔 Nenhum paciente encontrado</p>
            {searchTerm && (
              <p className="search-tip">
                Tente buscar por outro nome ou limpe a busca
              </p>
            )}
          </div>
        ) : (
          <div className="patients-grid">
            {filteredPatients.map((patient) => (
              <div
                key={patient.id}
                className="patient-card"
                onClick={() => handlePatientClick(patient.id)}
              >
                <div className="patient-avatar">
                  {getInitials(patient.name)}
                </div>
                <div className="patient-info">
                  <h3>{patient.name}</h3>
                  <p className="patient-details">
                    {patient.age} anos • {patient.gender}
                  </p>
                  <p className="patient-phone">📞 {patient.phone}</p>
                  {patient.lastVisit && (
                    <p className="patient-last-visit">
                      📅 Última visita: {patient.lastVisit}
                    </p>
                  )}
                </div>
                <div className="patient-badge">{patient.yearStart}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
