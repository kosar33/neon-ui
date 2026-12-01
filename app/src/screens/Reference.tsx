/** Справочник: таблицы ПИМУ + аналитические реакции. Блокируется на контроле. */
import { useState } from 'react';
import {
  INDICATORS_TABLE,
  KIELLAND_TABLE,
  KS_TABLE,
  POTENTIALS_TABLE,
  PHYSIOLOGICAL_37C,
} from '../chem/referenceData';
import { ANALYTICAL_REACTIONS_22 } from '../data/pimuExtraBank';
import { Capsule } from '../ui/Capsule';

export function Reference({ blocked = false }: { blocked?: boolean }) {
  const [tab, setTab] = useState<'ks' | 'pot' | 'ind' | 'anal'>('ks');

  if (blocked) {
    return (
      <main style={{ padding: '8px 14px 28px', maxWidth: 720, margin: '0 auto' }}>
        <div className="card">
          <strong>Справочник заблокирован</strong>
          <p className="muted" style={{ fontSize: 13.5, marginTop: 6 }}>
            Идёт слепой контроль: таблицы и аналитические реакции недоступны, чтобы не подсказывать.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main style={{ padding: '8px 14px 28px', maxWidth: 720, margin: '0 auto' }}>
      <div className="card">
        <div className="row">
          <button className={`btn${tab === 'ks' ? ' btn-primary' : ''}`} onClick={() => setTab('ks')}>
            Kₛ
          </button>
          <button className={`btn${tab === 'pot' ? ' btn-primary' : ''}`} onClick={() => setTab('pot')}>
            φ°
          </button>
          <button className={`btn${tab === 'ind' ? ' btn-primary' : ''}`} onClick={() => setTab('ind')}>
            индикаторы
          </button>
          <button className={`btn${tab === 'anal' ? ' btn-primary' : ''}`} onClick={() => setTab('anal')}>
            реакции
          </button>
        </div>
      </div>

      {tab === 'ks' ? (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="spread">
            <strong>Произведения растворимости</strong>
            <Capsule value={KS_TABLE.length} unit="солей" tone="M" />
          </div>
          <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
            {KS_TABLE.map((k) => (
              <li key={k.id} className="spread">
                <span>{k.formula}</span>
                <span className="muted" style={{ fontSize: 12.5 }}>
                  Kₛ = {k.Ks.toExponential(2)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {tab === 'pot' ? (
        <div className="card" style={{ marginTop: 12 }}>
          <strong>Стандартные потенциалы</strong>
          <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
            {POTENTIALS_TABLE.slice(0, 20).map((p) => (
              <li key={p.id} className="spread">
                <span>{p.halfReaction}</span>
                <span className="muted" style={{ fontSize: 12.5 }}>
                  {p.E0_pimu.toFixed(3)} В
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {tab === 'ind' ? (
        <div className="card" style={{ marginTop: 12 }}>
          <strong>Индикаторы</strong>
          <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
            {INDICATORS_TABLE.map((i) => (
              <li key={i.id} className="spread">
                <span>{i.id}</span>
                <span className="muted" style={{ fontSize: 12.5 }}>
                  pT {i.pT}
                </span>
              </li>
            ))}
          </ul>
          <div className="muted" style={{ fontSize: 12.5, marginTop: 8 }}>
            Ионная сила плазмы: {PHYSIOLOGICAL_37C.plasmaIonicStrength} М · таблица Килланда: {KIELLAND_TABLE.length} строк
          </div>
        </div>
      ) : null}

      {tab === 'anal' ? (
        <div className="card" style={{ marginTop: 12 }}>
          <strong>Аналитические реакции ({ANALYTICAL_REACTIONS_22.length})</strong>
          <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
            {ANALYTICAL_REACTIONS_22.map((r) => (
              <li key={r.ion}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                  {r.ion} · {r.kind === 'cation' ? 'катион' : 'анион'}
                </div>
                {r.reactions.slice(0, 2).map((x, i) => (
                  <div key={i} className="muted" style={{ fontSize: 12.5 }}>
                    {x.reagent} → {x.product}
                  </div>
                ))}
                {r.flame ? (
                  <div className="muted" style={{ fontSize: 12.5 }}>
                    пламя: {r.flame}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </main>
  );
}
