/** Реестр интерактивных лабораторий по id темы учебного плана ПИМУ. */
import type { ReactNode } from 'react';
import { SolutionsLab } from './SolutionsLab';
import { TitrationLab } from './TitrationLab';
import { RedoxBuilder } from './RedoxBuilder';
import { ThermoLab } from './ThermoLab';
import { KineticsLab } from './KineticsLab';
import { EquilibriumLab } from './EquilibriumLab';
import { WaterGasLab } from './WaterGasLab';
import { ColligativeLab } from './ColligativeLab';
import { ElectrolytesLab } from './ElectrolytesLab';
import { BufferLab } from './BufferLab';
import { ElectrochemLab } from './ElectrochemLab';
import { ColloidsLab } from './ColloidsLab';
import { ComplexesLab } from './ComplexesLab';
import { AnalyticalLab } from './AnalyticalLab';

export function renderLabForTopic(topicId: string): ReactNode {
  switch (topicId) {
    case 'T1':
      return <SolutionsLab />;
    case 'T2':
      return <TitrationLab />;
    case 'T3':
      return <RedoxBuilder />;
    case 'T4':
      return <ThermoLab />;
    case 'T5':
      return <KineticsLab />;
    case 'T6':
      return <EquilibriumLab />;
    case 'T7A':
      return <WaterGasLab />;
    case 'T7B':
      return <ColligativeLab />;
    case 'T8':
      return <ElectrolytesLab />;
    case 'T9':
      return <BufferLab />;
    case 'T10':
      return <ElectrochemLab />;
    case 'T11_ADS':
      return <ColloidsLab defaultTab="adsorption" />;
    case 'T12_COL':
      return <ColloidsLab defaultTab="micelle" />;
    case 'EXT_CPLX':
      return <ComplexesLab />;
    case 'EXT_BIO_S':
      return <AnalyticalLab defaultGroup="s" />;
    case 'EXT_BIO_D':
      return <AnalyticalLab defaultGroup="d" />;
    case 'EXT_BIO_P':
      return <AnalyticalLab defaultGroup="p" />;
    default:
      return null;
  }
}

export {
  SolutionsLab,
  TitrationLab,
  RedoxBuilder,
  ThermoLab,
  KineticsLab,
  EquilibriumLab,
  WaterGasLab,
  ColligativeLab,
  ElectrolytesLab,
  BufferLab,
  ElectrochemLab,
  ColloidsLab,
  ComplexesLab,
  AnalyticalLab,
};
