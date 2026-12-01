/** Данные для тренажёра «Слепой микс» (6+6 контрастных пар, Самани и Пэн 2021)
 *  и объединённого банка «Найди баг» (BugCards + опечатки шпор + ERRATA_ALLOWLIST). */

export interface ContrastTwinItem {
  id: string;
  part: 1 | 2;
  pairTitle: string;
  /** Два внешне похожих задания без ярлыка темы. */
  cardA: {
    prompt: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    formulaTex: string;
  };
  cardB: {
    prompt: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    formulaTex: string;
  };
  contrastRule: string;
}

/** 6+6 контрастных пар-двойников для «Слепого микса». */
export const BLIND_MIX_PAIRS: ContrastTwinItem[] = [
  // ── Часть 1: Растворы, титриметрия, ОВР, термодинамика, кинетика, равновесие ──
  {
    id: 'mix-1',
    part: 1,
    pairTitle: 'Перманганат в разных средах',
    cardA: {
      prompt: 'Раствор KMnO₄ титрует H₂C₂O₄ в присутствии разбавленной H₂SO₄.',
      question: 'Чему равен фактор эквивалентности f_экв(KMnO₄)?',
      options: ['1/5', '1/3', '1/1', '5'],
      correctIndex: 0,
      explanation: 'В кислой среде MnO₄⁻ принимает 5e⁻ и восстанавливается до бесцветного Mn²⁺.',
      formulaTex: String.raw`\mathrm{MnO_4^-} + 8\mathrm{H^+} + 5e^- \to \mathrm{Mn^{2+}} + 4\mathrm{H_2O},\quad f_{\text{экв}} = \frac{1}{5}`,
    },
    cardB: {
      prompt: 'Раствор KMnO₄ реагирует с Na₂SO₃ в сильнощелочной среде (избыток KOH).',
      question: 'Чему равен фактор эквивалентности f_экв(KMnO₄)?',
      options: ['1/5', '1/3', '1/1', '1/2'],
      correctIndex: 2,
      explanation: 'В сильнощелочной среде MnO₄⁻ принимает всего 1e⁻ и переходит в зелёный манганат MnO₄²⁻.',
      formulaTex: String.raw`\mathrm{MnO_4^-} + e^- \to \mathrm{MnO_4^{2-}},\quad f_{\text{экв}} = 1`,
    },
    contrastRule: 'Один и тот же окислитель меняет M_экв в 5 раз (31,6 ↔ 158 г/моль) только от pH среды.',
  },
  {
    id: 'mix-2',
    part: 1,
    pairTitle: 'Индикатор для сильной и слабой кислоты',
    cardA: {
      prompt: '0,1 М HCl титруют 0,1 М NaOH.',
      question: 'Какой диапазон скачка pH и какой индикатор подойдёт?',
      options: ['pH 4,3–9,7 — подойдут и МО, и фенолфталеин', 'pH 7,7–9,7 — только фенолфталеин', 'pH 3,1–4,4 — только МО'],
      correctIndex: 0,
      explanation: 'Сильная кислота + сильное основание дают симметричный широкий скачок вокруг pH = 7.',
      formulaTex: String.raw`\mathrm{pH}_{\text{экв}} = 7{,}00,\quad \text{скачок } [4{,}3;\, 9{,}7]`,
    },
    cardB: {
      prompt: '0,1 М CH₃COOH (pKa = 4,76) титруют 0,1 М NaOH.',
      question: 'Какой индикатор обязан использоваться?',
      options: ['Метиловый оранжевый (pT = 4,0)', 'Фенолфталеин (pT = 9,0)', 'Любой кислотный'],
      correctIndex: 1,
      explanation: 'В точке эквивалентности соль CH₃COONa гидролизуется по аниону → pH ≈ 8,72. Метилоранж сменит цвет слишком рано!',
      formulaTex: String.raw`\mathrm{pH}_{\text{экв}} \approx 8{,}72 \in [7{,}7;\, 9{,}7] \Rightarrow \text{фенолфталеин}`,
    },
    contrastRule: 'Не запоминай «кислота = метилоранж»: смотри на гидролиз соли в точке эквивалентности.',
  },
  {
    id: 'mix-3',
    part: 1,
    pairTitle: 'Закон Гесса: образование vs сгорание',
    cardA: {
      prompt: 'Даны стандартные энтальпии ОБРАЗОВАНИЯ ΔfH° всех веществ реакции A → B.',
      question: 'Как вычисляется ΔrH° реакции?',
      options: ['ΣΔfH°(продукты) − ΣΔfH°(реагенты)', 'ΣΔfH°(реагенты) − ΣΔfH°(продукты)', 'Сумма всех энтальпий'],
      correctIndex: 0,
      explanation: 'Через теплоты образования всегда «конец минус начало» (продукты − реагенты).',
      formulaTex: String.raw`\Delta_r H^\circ = \sum \nu \Delta_f H^\circ(\text{прод}) - \sum \nu \Delta_f H^\circ(\text{реаг})`,
    },
    cardB: {
      prompt: 'Даны стандартные теплоты СГОРАНИЯ ΔcH° глюкозы и этанола для реакции брожения.',
      question: 'Как вычисляется ΔrH° брожения?',
      options: ['ΣΔcH°(продукты) − ΣΔcH°(реагенты)', 'ΣΔcH°(реагенты) − ΣΔcH°(продукты)', 'Делить на 298 К'],
      correctIndex: 1,
      explanation: 'По теплотам сгорания знак обратный: «реагенты минус продукты»!',
      formulaTex: String.raw`\Delta_r H^\circ = \sum \nu \Delta_c H^\circ(\text{реаг}) - \sum \nu \Delta_c H^\circ(\text{прод})`,
    },
    contrastRule: 'Образование → Продукты − Реагенты; Сгорание → Реагенты − Продукты.',
  },
  {
    id: 'mix-4',
    part: 1,
    pairTitle: 'lg vs ln в термодинамике и Сеченове',
    cardA: {
      prompt: 'Дано ΔG° = +14 кДж/моль при 310 К. Нужно найти константу равновесия K.',
      question: 'Если посчитали −ΔG°/(2,303·RT) = −2,36, то чему равно K?',
      options: ['10^(−2,36) ≈ 4,37·10⁻³', 'e^(−2,36) ≈ 0,094', '−2,36 · 2,303'],
      correctIndex: 0,
      explanation: 'Деление на 2,303 даёт десятичный lg K, поэтому потенцировать нужно по основанию 10 (ошибка шпоры в 23 раза!).',
      formulaTex: String.raw`\lg K = -\frac{\Delta G^\circ}{2{,}303\,RT} \Rightarrow K = 10^{\lg K}`,
    },
    cardB: {
      prompt: 'Фермент снижает Ea на 67 кДж/моль при 310 К. Посчитали ΔEa/(RT) = 26,0.',
      question: 'Во сколько раз ускорится реакция k₂/k₁?',
      options: ['10²⁶', 'e²⁶ ≈ 1,95·10¹¹', '26 · 8,314'],
      correctIndex: 1,
      explanation: 'Без множителя 2,303 в знаменателе получено ln(k₂/k₁) = 26 → возводим e в степень 26.',
      formulaTex: String.raw`\ln\frac{k_2}{k_1} = \frac{\Delta E_a}{RT} \Rightarrow \frac{k_2}{k_1} = e^{26}`,
    },
    contrastRule: 'Есть 2,303 в знаменателе → это lg (основание 10); нет 2,303 → это ln (основание e).',
  },
  {
    id: 'mix-5',
    part: 1,
    pairTitle: 'Кристаллогидрат vs безводная соль',
    cardA: {
      prompt: 'Нужно приготовить 500 г 10% раствора CaCl₂ из безводного порошка CaCl₂.',
      question: 'Сколько граммов порошка и воды нужно?',
      options: ['50 г соли + 450 г воды', '98,65 г соли + 401,35 г воды', '50 г соли + 500 г воды'],
      correctIndex: 0,
      explanation: 'Безводная соль не несёт с собой воду: 50 г CaCl₂ + 450 г воды = 500 г.',
      formulaTex: String.raw`m_{\text{воды}} = 500 - 50 = 450\ \text{г}`,
    },
    cardB: {
      prompt: 'Нужно приготовить 500 г 10% раствора CaCl₂ из кристаллогидрата CaCl₂·6H₂O.',
      question: 'Сколько граммов воды долить к 98,65 г кристаллогидрата?',
      options: ['450 мл воды', '401,35 мл воды', '500 мл воды'],
      correctIndex: 1,
      explanation: '48,65 г воды уже спрятаны внутри кристаллов CaCl₂·6H₂O, поэтому доливаем только 500 − 98,65 = 401,35 мл.',
      formulaTex: String.raw`m_{\text{воды}} = m_{\text{р-ра}} - m_{\text{крист}} = 500 - 98{,}65 = 401{,}35\ \text{г}`,
    },
    contrastRule: 'Вода кристаллогидрата входит в общую массу раствора: всегда вычитай m_крист, а не m_безв.',
  },
  {
    id: 'mix-6',
    part: 1,
    pairTitle: 'Порядок реакции: τ₀,₅ зависит от C₀?',
    cardA: {
      prompt: 'Период полураспада изотопа ¹³¹I равен 8 сут. Начальную дозу увеличили вдвое.',
      question: 'Как изменится время полураспада τ₀,₅?',
      options: ['Не изменится (8 сут)', 'Вырастет вдвое (16 сут)', 'Уменьшится вдвое (4 сут)'],
      correctIndex: 0,
      explanation: 'Радиоактивный распад — реакция 1-го порядка: τ₀,₅ = ln 2 / k не зависит от C₀.',
      formulaTex: String.raw`\tau_{0.5} = \frac{\ln 2}{k} \neq f(C_0)`,
    },
    cardB: {
      prompt: 'Фермент работает при полном насыщении субстратом (0-й порядок). Концентрацию C₀ увеличили вдвое.',
      question: 'Как изменится время полупревращения τ₀,₅?',
      options: ['Не изменится', 'Вырастет вдвое', 'Уменьшится вдвое'],
      correctIndex: 1,
      explanation: 'Для 0-го порядка скорость постоянна (v = k), поэтому переработка вдвое большего запаса займёт вдвое больше времени.',
      formulaTex: String.raw`\tau_{0.5} = \frac{C_0}{2k} \propto C_0`,
    },
    contrastRule: '0-й порядок: τ₀,₅ ∝ C₀; 1-й порядок: τ₀,₅ = const; 2-й порядок: τ₀,₅ ∝ 1/C₀.',
  },

  // ── Часть 2: Коллигатив, электролиты, буферы, электрохимия, коллоиды, комплексы ──
  {
    id: 'mix-7',
    part: 2,
    pairTitle: '0,15 М глюкоза vs 0,15 М NaCl для крови',
    cardA: {
      prompt: 'В пробирку с эритроцитами добавили 0,15 М водный раствор глюкозы (37 °C).',
      question: 'Что произойдёт с эритроцитами?',
      options: ['Гемолиз (гипотонический, 150 мОсмоль/л)', 'Норма (изотонический)', 'Плазмолиз (гипертонический)'],
      correctIndex: 0,
      explanation: 'Глюкоза — неэлектролит (i = 1) → 150 мОсмоль/л < 285 мОсмоль/л → вода устремится внутрь клетки (гемолиз).',
      formulaTex: String.raw`C_{\text{осм}} = 1 \cdot 0{,}15 = 150\ \text{мОсмоль/л} < 285`,
    },
    cardB: {
      prompt: 'В пробирку с эритроцитами добавили 0,15 М водный раствор NaCl (37 °C, α ≈ 0,95).',
      question: 'Какова тоничность раствора?',
      options: ['Гипотонический', 'Изотонический (~292 мОсмоль/л)', 'Гипертонический'],
      correctIndex: 1,
      explanation: 'NaCl диссоциирует на 2 иона (i ≈ 1,95) → ~292 мОсмоль/л — попадает точно в норму крови ПИМУ 285–295 мОсмоль/л.',
      formulaTex: String.raw`C_{\text{осм}} \approx 1{,}95 \cdot 150 \approx 292\ \text{мОсмоль/л} \in [285;\, 295]`,
    },
    contrastRule: 'Молярность одинакова (0,15 М), но осмолярность различается вдвое из-за фактора Вант-Гоффа i!',
  },
  {
    id: 'mix-8',
    part: 2,
    pairTitle: 'Кислотный vs основный буфер',
    cardA: {
      prompt: 'Смешали 0,1 М CH₃COOH (pKa = 4,76) и 0,2 М CH₃COONa.',
      question: 'Что даёт формула 4,76 + lg(0,2/0,1) = 5,06?',
      options: ['Сразу pH = 5,06', 'pOH = 5,06 → pH = 8,94', 'Степень гидролиза'],
      correctIndex: 0,
      explanation: 'Для буфера «слабая кислота + соль» уравнение Гендерсона–Хассельбаха даёт напрямую pH.',
      formulaTex: String.raw`\mathrm{pH} = \mathrm{p}K_a + \lg\frac{C_{\text{соли}}}{C_{\text{к-ты}}} = 5{,}06`,
    },
    cardB: {
      prompt: 'Смешали 0,1 М NH₃·H₂O (pKb = 4,76) и 0,5 М NH₄Cl.',
      question: 'Что даёт формула 4,76 + lg(0,5/0,1) = 5,46?',
      options: ['Сразу pH = 5,46', 'pOH = 5,46 → pH = 14 − 5,46 = 8,54', 'pKw'],
      correctIndex: 1,
      explanation: 'Для буфера «слабое основание + соль» расчёт через pKb даёт pOH! Забыть вычесть из 14 — частая ошибка.',
      formulaTex: String.raw`\mathrm{pOH} = \mathrm{p}K_b + \lg\frac{C_{\text{соли}}}{C_{\text{осн}}} = 5{,}46 \Rightarrow \mathrm{pH} = 8{,}54`,
    },
    contrastRule: 'Видишь pKb (аммиачный буфер) → формула даёт pOH, в конце обязательно pH = 14 − pOH.',
  },
  {
    id: 'mix-9',
    part: 2,
    pairTitle: 'Заряд мицеллы AgI: чей избыток?',
    cardA: {
      prompt: 'Золь AgI получили, приливая AgNO₃ к ИЗБЫТКУ KI.',
      question: 'Какой знак заряда у гранулы и какие ионы вызовут коагуляцию быстрее?',
      options: ['Заряд (−), коагулируют катионы (Al³⁺ ≫ Ca²⁺ ≫ Na⁺)', 'Заряд (+), коагулируют анионы', 'Мицелла нейтральна'],
      correctIndex: 0,
      explanation: 'По правилу Панета–Фаянса на ядре AgI достраивается родственный ион из избытка — I⁻ → гранула отрицательна.',
      formulaTex: String.raw`\left\{[m(\mathrm{AgI})]\,n\mathrm{I^-}\,(n-x)\mathrm{K^+}\right\}^{x-} x\mathrm{K^+}`,
    },
    cardB: {
      prompt: 'Золь AgI получили, приливая KI к ИЗБЫТКУ AgNO₃.',
      question: 'Какой знак заряда у гранулы и какие ионы вызовут коагуляцию?',
      options: ['Заряд (−), катионы', 'Заряд (+), коагулируют анионы (PO₄³⁻ ≫ SO₄²⁻ ≫ Cl⁻)', 'Заряд 0'],
      correctIndex: 1,
      explanation: 'В избытке AgNO₃ потенциалопределяющий ион — Ag⁺ → гранула положительна, коагулируют многозарядные анионы (z⁶).',
      formulaTex: String.raw`\left\{[m(\mathrm{AgI})]\,n\mathrm{Ag^+}\,(n-x)\mathrm{NO_3^-}\right\}^{x+} x\mathrm{NO_3^-}`,
    },
    contrastRule: 'Один и тот же AgI меняет знак заряда и ион-коагулятор в зависимости от того, какой реагент в избытке.',
  },
  {
    id: 'mix-10',
    part: 2,
    pairTitle: 'Трилон Б vs Тетацин-кальций',
    cardA: {
      prompt: 'Лаборант берёт кровь в пробирку (in vitro) и добавляет динатриевую соль ЭДТА (Трилон Б).',
      question: 'Почему Трилон Б нельзя просто ввести в/в при отравлении свинцом?',
      options: ['Он жёстко свяжет ионы Ca²⁺ плазмы → гипокальциемия/тетания', 'Он вообще не образует хелатов', 'Он окисляет гемоглобин'],
      correctIndex: 0,
      explanation: 'Трилон Б (Na₂H₂ЭДТА) связывает свободный Ca²⁺ крови (поэтому используется как антикоагулянт in vitro и в комплексонометрии).',
      formulaTex: String.raw`\mathrm{Na_2H_2\text{ЭДТА}} + \mathrm{Ca^{2+}} \to [\mathrm{Ca\text{ЭДТА}}]^{2-} + 2\mathrm{Na^+} + 2\mathrm{H^+}`,
    },
    cardB: {
      prompt: 'Пациенту с отравлением свинцом внутривенно вводят Тетацин-кальций (CaNa₂ЭДТА).',
      question: 'Почему этот препарат безопасен для кальция плазмы?',
      options: ['Кальций уже встроен в комплекс и обменивается только на более прочный Pb²⁺', 'Он не растворяется в крови', 'В нём нет ЭДТА'],
      correctIndex: 0,
      explanation: 'В CaNa₂ЭДТА кальций уже насытил хелат; Pb²⁺ вытесняет Ca²⁺ (K_уст(Pb) ≫ K_уст(Ca)) и выводится почками.',
      formulaTex: String.raw`[\mathrm{Ca\text{ЭДТА}}]^{2-} + \mathrm{Pb^{2+}} \to [\mathrm{Pb\text{ЭДТА}}]^{2-} + \mathrm{Ca^{2+}}`,
    },
    contrastRule: 'Трилон Б = Na₂H₂ЭДТА (in vitro, забирает Ca²⁺); Тетацин-кальций = CaNa₂ЭДТА (in vivo антидот Pb²⁺).',
  },
  {
    id: 'mix-11',
    part: 2,
    pairTitle: 'CO₃²⁻ vs HCO₃⁻ (качественные реакции)',
    cardA: {
      prompt: 'К раствору добавили фенолфталеин и CaCl₂ на холоду: раствор стал малиновым и выпал белый осадок.',
      question: 'Какой анион в пробирке?',
      options: ['Карбонат CO₃²⁻', 'Гидрокарбонат HCO₃⁻', 'Ацетат CH₃COO⁻'],
      correctIndex: 0,
      explanation: 'CO₃²⁻ даёт сильный гидролиз (pH > 10 → малиновый ФФ) и сразу осаждает CaCO₃↓ на холоду.',
      formulaTex: String.raw`\mathrm{Ca^{2+}} + \mathrm{CO_3^{2-}} \to \mathrm{CaCO_3}\downarrow`,
    },
    cardB: {
      prompt: 'К раствору добавили фенолфталеин и CaCl₂ на холоду: бесцветный раствор, осадок выпал только при кипячении.',
      question: 'Какой анион в пробирке?',
      options: ['Карбонат CO₃²⁻', 'Гидрокарбонат HCO₃⁻', 'Сульфат SO₄²⁻'],
      correctIndex: 1,
      explanation: 'Ca(HCO₃)₂ растворим на холоду и разлагается до CaCO₃↓ + CO₂↑ только при кипячении; pH ≈ 8,3 (ФФ бесцветен).',
      formulaTex: String.raw`\mathrm{Ca(HCO_3)_2} \xrightarrow{t^\circ} \mathrm{CaCO_3}\downarrow + \mathrm{CO_2}\uparrow + \mathrm{H_2O}`,
    },
    contrastRule: 'Оба шипят с HCl, но различаются по фенолфталеину и осаждению Ca²⁺ на холоду.',
  },
  {
    id: 'mix-12',
    part: 2,
    pairTitle: 'Ag⁺ + PO₄³⁻ vs Ag⁺ + I⁻ (оба жёлтые!)',
    cardA: {
      prompt: 'С AgNO₃ выпал жёлтый осадок. При добавлении разбавленной HNO₃ осадок ПОЛНОСТЬЮ растворился.',
      question: 'Какой анион был в растворе?',
      options: ['Фосфат PO₄³⁻ (Ag₃PO₄↓)', 'Иодид I⁻ (AgI↓)', 'Хлорид Cl⁻'],
      correctIndex: 0,
      explanation: 'Ag₃PO₄ — соль слабой кислоты, поэтому легко растворяется и в HNO₃, и в NH₃·H₂O.',
      formulaTex: String.raw`\mathrm{Ag_3PO_4}\downarrow + 3\mathrm{HNO_3} \to 3\mathrm{AgNO_3} + \mathrm{H_3PO_4}`,
    },
    cardB: {
      prompt: 'С AgNO₃ выпал ярко-жёлтый осадок. Он НЕ растворился ни в HNO₃, ни в концентрированном NH₃.',
      question: 'Какой анион был в растворе?',
      options: ['Фосфат PO₄³⁻', 'Иодид I⁻ (AgI↓)', 'Бромид Br⁻'],
      correctIndex: 1,
      explanation: 'У AgI сверхнизкое Ks = 8,3·10⁻¹⁷ — его не берёт ни азотная кислота, ни аммиак.',
      formulaTex: String.raw`\mathrm{Ag^+} + \mathrm{I^-} \to \mathrm{AgI}\downarrow \quad (K_s = 8{,}3\cdot 10^{-17})`,
    },
    contrastRule: 'Оба осадка жёлтые — всегда проверяй растворимость в HNO₃ (Ag₃PO₄ растворяется, AgI — нет).',
  },
];
