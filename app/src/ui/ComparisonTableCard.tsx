/** Таблица сравнения («Святая Троица») с рендером формул через KaTeX и защитой от переполнения на 390px. */
import type { ComparisonTable } from '../data/pedagogyPack';
import { ChemFormula } from './ChemFormula';

export function ComparisonTableCard({ table, compact = false }: { table: ComparisonTable; compact?: boolean }) {
  return (
    <section className={compact ? 'card-subtle space-y-2.5' : 'card space-y-3'}>
      <h3 className="lab-h3">{table.title}</h3>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Критерий</th>
              <th>{table.colA}</th>
              <th>{table.colB}</th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, idx) => (
              <tr key={idx}>
                <td className="font-semibold">{row.criterion}</td>
                <td>
                  <div className="space-y-1">
                    <div>{row.a}</div>
                    {row.aTex && (
                      <div className="katex-display-wrap">
                        <ChemFormula tex={row.aTex} />
                      </div>
                    )}
                  </div>
                </td>
                <td>
                  <div className="space-y-1">
                    <div>{row.b}</div>
                    {row.bTex && (
                      <div className="katex-display-wrap">
                        <ChemFormula tex={row.bTex} />
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
