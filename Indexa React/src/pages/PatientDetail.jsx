import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { logAction, patientsAPI, recordsAPI } from "../services/api";
import { getInitials, GENDERS, sortRecordsDesc } from "../utils/helpers";
import { validatePatient } from "../utils/validation";
import "./PatientDetail.css";

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadPatientData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadPatientData = () => {
    patientsAPI
      .getById(id)
      .then((data) => {
        setPatient(data);
        setEditForm(data);
      })
      .catch((error) => {
        console.error("Erro ao carregar paciente:", error);
        alert("Erro ao carregar dados do paciente");
        navigate("/");
      });

    // Histórico do mais recente para o mais antigo
    recordsAPI
      .getByPatient(id)
      .then((data) => setRecords(sortRecordsDesc(data)))
      .catch(console.error);
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      setEditForm(patient);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm({ ...editForm, [name]: value });
  };

  const handleSaveEdit = async () => {
    // Mesmas regras de negócio do cadastro (História 01)
    const error = validatePatient(editForm);
    if (error) {
      alert(error);
      return;
    }

    try {
      const updated = {
        ...editForm,
        name: editForm.name.trim(),
        phone: editForm.phone.trim(),
        age: parseInt(editForm.age, 10),
      };
      const saved = await patientsAPI.update(id, updated);
      setPatient(saved);
      setIsEditing(false);
      await logAction("ALTERAR", "paciente", id, `Dados do paciente "${updated.name}" alterados`);
      alert("Paciente atualizado com sucesso!");
    } catch (error) {
      console.error("Erro ao atualizar:", error);
      alert("Erro ao atualizar paciente. Tente novamente.");
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteModal(true);
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);

    try {
      // Primeiro, excluir todos os prontuários do paciente (integridade referencial)
      for (const record of records) {
        await recordsAPI.delete(record.id);
      }

      // Depois, excluir o paciente
      await patientsAPI.delete(id);

      await logAction(
        "EXCLUIR",
        "paciente",
        id,
        `Paciente "${patient.name}" excluído junto com ${records.length} prontuário(s)`,
      );

      alert("Paciente excluído com sucesso!");
      navigate("/");
    } catch (error) {
      console.error("Erro ao excluir paciente:", error);
      alert(`Erro ao excluir paciente: ${error.message}`);
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleAddRecord = () => {
    navigate(`/record/new/${id}`);
  };

  const truncate = (text = "", size) =>
    text.length > size ? `${text.substring(0, size)}...` : text;

  if (!patient) return <div className="loading">Carregando...</div>;

  return (
    <div className="patient-detail-page">
      <div className="top-actions">
        <button className="back-btn" onClick={() => navigate("/")}>
          ← Voltar
        </button>
        <div className="action-buttons-top">
          <button
            className="btn-edit"
            onClick={() => navigate(`/patient/${id}/report`)}
            disabled={isEditing}
          >
            Relatório
          </button>
          <button className="btn-edit" onClick={handleEditToggle}>
            {isEditing ? "Cancelar" : "Editar"}
          </button>
          <button
            className="btn-delete"
            onClick={handleDeleteClick}
            disabled={isDeleting}
          >
            Excluir
          </button>
        </div>
      </div>

      <div className="patient-header">
        <div className="patient-avatar-large">{getInitials(patient.name)}</div>
        <div className="patient-header-info">
          {isEditing ? (
            <input
              type="text"
              name="name"
              value={editForm.name}
              onChange={handleInputChange}
              className="edit-input"
            />
          ) : (
            <h1>{patient.name}</h1>
          )}
          <p>
            {isEditing ? (
              <input
                type="number"
                name="age"
                value={editForm.age}
                onChange={handleInputChange}
                className="edit-input-small"
                min="0"
                max="150"
              />
            ) : (
              patient.age
            )}{" "}
            anos •{" "}
            {isEditing ? (
              <select
                name="gender"
                value={editForm.gender}
                onChange={handleInputChange}
                className="edit-select"
              >
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            ) : (
              patient.gender
            )}
          </p>
        </div>
      </div>

      <div className="patient-meta">
        <p>
          📞{" "}
          {isEditing ? (
            <input
              type="text"
              name="phone"
              value={editForm.phone}
              onChange={handleInputChange}
              className="edit-input-small"
            />
          ) : (
            patient.phone
          )}
        </p>
        {isEditing && (
          <p>
            Ano de início:{" "}
            <input
              type="number"
              name="yearStart"
              value={editForm.yearStart}
              onChange={handleInputChange}
              className="edit-input-small"
              min="1900"
              max={new Date().getFullYear()}
            />
          </p>
        )}
        {patient.lastVisit && <p>Última visita: {patient.lastVisit}</p>}
      </div>

      {isEditing && (
        <div className="edit-actions">
          <button className="btn-save" onClick={handleSaveEdit}>
            Salvar Alterações
          </button>
        </div>
      )}

      <div className="patient-stats-grid">
        <div className="stat-box">
          <h3>{records.length}</h3>
          <p>Prontuários</p>
        </div>
        <div className="stat-box">
          <h3>{patient.yearStart}</h3>
          <p>Ano de Início</p>
        </div>
      </div>

      <div className="records-section">
        <div className="records-header">
          <h2>Histórico de Prontuários</h2>
          <div className="records-header-actions">
            <span className="records-badge">{records.length} registros</span>
            <button className="btn-add-record" onClick={handleAddRecord}>
              Novo Prontuário
            </button>
          </div>
        </div>

        {records.length === 0 ? (
          <p className="no-records">Nenhum prontuário encontrado</p>
        ) : (
          records.map((record) => (
            <div
              key={record.id}
              className="record-card"
              onClick={() => navigate(`/record/${record.id}`)}
            >
              <div className="record-content">
                <div className="record-date">
                  <strong>{record.date}</strong>
                  <p>{record.doctor}</p>
                </div>
                <div className="record-preview">
                  <p>
                    <strong>Subjetivo:</strong>
                  </p>
                  <p>{truncate(record.subjective, 80)}</p>
                  <p>
                    <strong>Avaliação:</strong>
                  </p>
                  <p className="assessment-text">{truncate(record.assessment, 120)}</p>
                </div>
                <div className="record-badges">
                  <span className="badge badge-soap">{record.method}</span>
                  <span className="badge badge-complete">{record.status}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal de Confirmação de Exclusão */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={handleCancelDelete}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Confirmar Exclusão</h2>
            <p>
              Tem certeza que deseja excluir o paciente{" "}
              <strong>{patient.name}</strong>?
            </p>
            {records.length > 0 && (
              <p className="warning-text">
                Atenção: {records.length} prontuário(s) também será(ão)
                excluído(s)!
              </p>
            )}
            <p className="warning-text-danger">
              Esta ação não pode ser desfeita!
            </p>
            <div className="modal-actions">
              <button
                className="btn-cancel"
                onClick={handleCancelDelete}
                disabled={isDeleting}
              >
                Cancelar
              </button>
              <button
                className="btn-confirm-delete"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Excluindo..." : "Confirmar Exclusão"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
