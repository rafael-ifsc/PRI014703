// Sprint 5 - Gráficos simples (sem bibliotecas externas) para os relatórios.
// Série única, uma só cor; valores escritos em texto e tooltip ao passar o mouse.

/** Barras horizontais: comparação entre categorias (gênero, faixa etária, médico...) */
export function BarChart({ data, unit = "" }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((s, d) => s + d.value, 0);

  if (data.length === 0) {
    return <p className="chart-empty">Sem dados no período.</p>;
  }

  return (
    <ul className="bar-chart">
      {data.map((d) => {
        const pct = total ? Math.round((d.value / total) * 100) : 0;
        const tip = `${d.label}: ${d.value}${unit} (${pct}%)`;
        return (
          <li key={d.label} className="bar-row" title={tip}>
            <span className="bar-label">{d.label}</span>
            <span className="bar-track">
              <span
                className="bar-fill"
                style={{ width: `${(d.value / max) * 100}%` }}
              />
            </span>
            <span className="bar-value">
              {d.value}
              <small> ({pct}%)</small>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Colunas verticais: evolução no tempo (atendimentos por mês) */
export function ColumnChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="column-chart" role="img" aria-label={data.map((d) => `${d.label}: ${d.value}`).join(", ")}>
      <div className="column-plot">
        {data.map((d) => (
          <div key={d.label} className="column-slot" title={`${d.label}: ${d.value} atendimento(s)`}>
            <span className="column-value">{d.value}</span>
            <span className="column-fill" style={{ height: `${(d.value / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="column-axis">
        {data.map((d) => (
          <span key={d.label}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}
