/* Централизованные TeX-строки курса. Все они прогоняются через KaTeX
 * с throwOnError:true в тестах — сырых $...$ и \ce{} в DOM не бывает. */

export const TEX = {
  vantHoff: String.raw`\frac{k_2}{k_1} = \gamma^{\frac{\Delta T}{10}} \;\Longrightarrow\; \ln\frac{k_2}{k_1} = \frac{\Delta T}{10}\,\ln\gamma`,
  arrheniusDiff: String.raw`\ln\frac{k_2}{k_1} = \frac{E_a}{RT_1} - \frac{E_a}{RT_2} = \frac{E_a}{R}\left(\frac{T_2 - T_1}{T_1 \cdot T_2}\right) = \frac{E_a}{R}\left(\frac{\Delta T}{T_1 \cdot T_2}\right)`,
  eaWorking: String.raw`E_a = \frac{R \cdot T_1 \cdot T_2 \cdot \ln\gamma}{10}`,
  eaExample5: String.raw`E_a = \frac{8{,}314 \cdot 303 \cdot 343 \cdot \ln 2}{10} \approx 59\,892{,}5\ \text{Дж/моль} \approx 59{,}9\ \text{кДж/моль}`,
  budget310: String.raw`RT = 8{,}314 \cdot 310 \approx 2577{,}3\ \text{Дж/моль} \approx 2{,}577\ \text{кДж/моль}`,
  catalyst: String.raw`\ln\frac{k_2}{k_1} = \frac{\Delta E_a}{RT} \;\Longrightarrow\; \frac{k_2}{k_1} = e^{\frac{\Delta E_a}{RT}}`,
  catalystExample6: String.raw`\ln\frac{k_2}{k_1} = \frac{(107 - 40)\cdot 10^{3}}{8{,}314 \cdot 310} \approx 26 \;\Longrightarrow\; \frac{k_2}{k_1} = e^{26} \approx 1{,}96 \cdot 10^{11}`,
  unitsBug: String.raw`\frac{67}{8{,}314 \cdot 310} \approx 0{,}026 \;\Longrightarrow\; e^{0{,}026} \approx 1{,}026`,
  gammaT: String.raw`\gamma(T) = e^{\frac{E_a}{R}\cdot\frac{10}{T\,(T + 10)}}`,
  ln16: String.raw`\ln 16 = 4 \cdot \ln 2 \approx 2{,}773`,
  e26: String.raw`e^{26} \approx 1{,}96 \cdot 10^{11}`,
  acidRule: String.raw`\text{не хватает } 1\,\mathrm{O} \to +1\,\mathrm{H_2O}; \quad \text{не хватает } 1\,\mathrm{H} \to +1\,\mathrm{H^+}`,
  baseRule: String.raw`\text{избыток } n\,\mathrm{O} \to n\,\mathrm{H_2O}\text{ в эту сторону}, \; 2n\,\mathrm{OH^-}\text{ в противоположную}`,
  neutralize: String.raw`\mathrm{H^+} + \mathrm{OH^-} \to \mathrm{H_2O}`,
  quench: String.raw`\underbrace{4\mathrm{H^+} + 4\mathrm{OH^-}}_{4\mathrm{H_2O}}`,
  electronArith: String.raw`-e^-:\; \text{заряд } +1 \qquad +e^-:\; \text{заряд } -1`,
  nok26: String.raw`\mathrm{НОК}(2, 6) = 6`,
  nok52: String.raw`\mathrm{НОК}(5, 2) = 10`,
  dualAcid: String.raw`3\,\mathrm{HNO_3}\;(\text{окислитель}) + 3\,\mathrm{HNO_3}\;(\text{соль}) = 6\,\mathrm{HNO_3}`,
  evenDivide: String.raw`6\mathrm{Cl_2} + 12\mathrm{OH^-} \to 10\mathrm{Cl^-} + 2\mathrm{ClO_3^-} + 6\mathrm{H_2O} \;\;\xrightarrow{\div 2}\;\; 3\mathrm{Cl_2} + 6\mathrm{OH^-} \to 5\mathrm{Cl^-} + \mathrm{ClO_3^-} + 3\mathrm{H_2O}`,
} as const;

export type TexKey = keyof typeof TEX;