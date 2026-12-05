import { BrowserRouter, Route, Routes } from "react-router-dom";
import About from "./pages/About";
import AuditLog from "./pages/AuditLog";
import NewPatient from "./pages/NewPatient";
import NewRecord from "./pages/NewRecord";
import PatientDetail from "./pages/PatientDetail";
import PatientList from "./pages/PatientList";
import PatientReport from "./pages/PatientReport";
import RecordDetail from "./pages/RecordDetail";
import Reports from "./pages/Reports";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PatientList />} />
        <Route path="/about" element={<About />} />
        <Route path="/patient/new" element={<NewPatient />} />
        <Route path="/patient/:id" element={<PatientDetail />} />
        <Route path="/patient/:id/report" element={<PatientReport />} />
        <Route path="/record/new/:patientId" element={<NewRecord />} />
        <Route path="/record/:id" element={<RecordDetail />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/audit" element={<AuditLog />} />
        <Route path="*" element={<PatientList />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
