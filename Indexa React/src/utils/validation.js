// Sprint 2 - Regras de negócio dos cadastros (História 01 e História 02)
import { GENDERS } from "./helpers";

/**
 * Valida os dados de um paciente (cadastro e edição).
 * Retorna a mensagem do primeiro erro encontrado, ou null se estiver válido.
 */
export const validatePatient = (data) => {
  const currentYear = new Date().getFullYear();

  if (!data.name || !String(data.name).trim()) {
    return "O nome é obrigatório!";
  }
  if (String(data.name).trim().length < 3) {
    return "O nome deve ter pelo menos 3 caracteres!";
  }

  const age = Number(data.age);
  if (data.age === "" || data.age == null || !Number.isInteger(age) || age < 0 || age > 150) {
    return "Insira uma idade válida (número inteiro entre 0 e 150)!";
  }

  if (!GENDERS.includes(data.gender)) {
    return "Selecione um gênero válido!";
  }

  if (!data.phone || !String(data.phone).trim()) {
    return "O telefone é obrigatório!";
  }
  const digits = String(data.phone).replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 13) {
    return "Insira um telefone válido (8 a 13 dígitos)!";
  }

  if (data.yearStart !== "" && data.yearStart != null) {
    const year = Number(data.yearStart);
    if (!Number.isInteger(year) || year < 1900 || year > currentYear) {
      return `O ano de início deve estar entre 1900 e ${currentYear}!`;
    }
  }

  return null;
};

/**
 * Valida os campos de um prontuário SOAP.
 * Subjetivo, Avaliação e Médico Responsável são obrigatórios.
 */
export const validateRecord = (data) => {
  if (!data.subjective || !data.subjective.trim()) {
    return "O campo 'Subjetivo' é obrigatório!";
  }
  if (!data.assessment || !data.assessment.trim()) {
    return "O campo 'Avaliação' é obrigatório!";
  }
  if (!data.doctor || !data.doctor.trim()) {
    return "O campo 'Médico Responsável' é obrigatório!";
  }
  return null;
};
