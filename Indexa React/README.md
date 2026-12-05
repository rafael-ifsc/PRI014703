**`# 🏥 Indexa App - Sistema de Prontuários Médicos`**

&nbsp;

**`## a medicina organizada.`**

&nbsp;

**`### Software web de prontuário eletrônico que estrutura informações clínicas seguindo rigorosamente o método SOAP (Subjetivo, Objetivo, Avaliação e Plano), transformando o atendimento médico em um processo mais seguro, ágil e padronizado.`**

&nbsp;

**`### 💡 Sistema de gerenciamento de prontuários médicos SOAP com React + Vite + JSON Server.`**

&nbsp;

**`## 🚀 Início Rápido`**

&nbsp;

**`### Pré-requisitos`**

&nbsp;

`- Node.js 18+ instalado`

`- npm ou yarn`

&nbsp;

**`### Instalação`**

&nbsp;

```` ```bash ````

`# 1. Instalar dependências`

`npm install`

&nbsp;

`# 2. Iniciar JSON Server (Terminal 1)`

`npm run server`

&nbsp;

`# 3. Iniciar aplicação React (Terminal 2)`

`npm run dev`

```` ``` ````

&nbsp;

``No Windows, basta dar dois cliques em `iniciar.bat` (sobe a API e o app e abre o navegador).``

&nbsp;

**`## 📋 Funcionalidades por sprint`**

&nbsp;

`| Sprint | Entrega | Onde está |`

`|---|---|---|`

``| 1 | Backlog, modelagem do banco (`patients`, `records`, `logs`) e dados de exemplo | `db.json` |``

``| 2 | Cadastros com regras de negócio (Histórias 01 e 02), validação também na edição | `src/utils/validation.js`, `NewPatient.jsx`, `NewRecord.jsx` |``

``| 3 | Processos: última visita automática, histórico ordenado, exclusões com integridade | `PatientDetail.jsx`, `RecordDetail.jsx`, `src/utils/helpers.js` |``

``| 4 | Trilha de auditoria imutável (horário do servidor) e busca/filtros de pacientes | `server/timestamps.cjs`, `src/services/api.js`, `PatientList.jsx` |``

``| 5 | Relatórios e indicadores (dashboard) | `/reports` — `Reports.jsx`, `src/components/Charts.jsx` |``

``| 6 | Relatório do paciente (imprimir/PDF), exportação CSV e relatório de auditoria | `/patient/:id/report`, `/audit` |``

&nbsp;

&nbsp;