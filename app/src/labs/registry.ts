/** Карта «день → лаборатория» и опорные конспекты. */
import type { ComponentType } from 'react';
import { ConcentrationConverter } from './ConcentrationConverter';
import { EquivalentScale } from './EquivalentScale';
import { TitrationLab } from './TitrationLab';
import { KineticsLab } from './KineticsLab';
import { EquilibriumLab } from './EquilibriumLab';
import { OsmosisLab } from './OsmosisLab';
import { ElectrochemLab } from './ElectrochemLab';
import { ColloidLab } from './ColloidLab';
import { ComplexLab } from './ComplexLab';

export interface LabEntry {
  id: string;
  title: string;
  fromDay: number;
  toDay: number;
  Comp: ComponentType;
}

export const LABS: LabEntry[] = [
  { id: 'conc', title: 'Конвертер концентраций', fromDay: 1, toDay: 2, Comp: ConcentrationConverter },
  { id: 'eqscale', title: 'Весы эквивалентов и ОВР', fromDay: 3, toDay: 4, Comp: EquivalentScale },
  { id: 'titr', title: 'Кривая титрования', fromDay: 5, toDay: 6, Comp: TitrationLab },
  { id: 'kinetics', title: 'Кинетика и log-лупа', fromDay: 8, toDay: 11, Comp: KineticsLab },
  { id: 'ice', title: 'Равновесие ICE', fromDay: 12, toDay: 13, Comp: EquilibriumLab },
  { id: 'osmosis', title: 'Осмос и эритроцит', fromDay: 15, toDay: 17, Comp: OsmosisLab },
  { id: 'electro', title: 'Электрохимия', fromDay: 22, toDay: 23, Comp: ElectrochemLab },
  { id: 'colloid', title: 'Коллоиды и мицелла', fromDay: 26, toDay: 27, Comp: ColloidLab },
  { id: 'complex', title: 'Комплексы', fromDay: 31, toDay: 33, Comp: ComplexLab },
];

export function labForDay(day: number): LabEntry | undefined {
  return LABS.find((l) => day >= l.fromDay && day <= l.toDay);
}
