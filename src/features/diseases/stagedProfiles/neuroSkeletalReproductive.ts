import type { StagedPathologyProfile } from "./cardioRespiratory";

/**
 * Staged multi-organ 3D pathophysiology profiles for Nervous (10), Skeletal (2), and Reproductive (4) diseases.
 * Grounded in Robbins & Cotran (10th ed., Ch. 21, 22, 26, 28), Harrison's (21st ed.), and Adams & Victor Neurology.
 */
export const NEURO_SKELETAL_REPRODUCTIVE_PROFILES: Record<string, StagedPathologyProfile> = {
  // ==========================================
  // NERVOUS (10)
  // ==========================================
  "ischemic-stroke": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: انسداد حاد شریان مغزی و ناحیه پنومبرا (ساعات اول)", en: "Stage 1: Acute MCA/ACA Occlusion & Ischemic Penumbra" },
        summary: {
          fa: "انسداد ترومبوتیک یا آمبولیک شریان مغزی میانی (M1) با بافت قابل نجات در پنجره طلایی ترومبولیز.",
          en: "Thromboembolic occlusion of MCA/ACA with salvageable ischemic penumbra.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: ادم سیتوتوکسیک و هسته انفارکتوس تثبیت‌شده", en: "Stage 2: Cytotoxic Edema & Established Infarct Core" },
        summary: {
          fa: "شکست پمپ Na+/K+ ← تورم سلولی، نکروز میعانی و درگیری الیاف رابط جسم پینه‌ای.",
          en: "Na+/K+ pump failure causes cytotoxic swelling, liquefactive necrosis, and callosal involvement.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: ادم بدخیم مغزی و اثر توده‌ای بر بطن‌های جانبی", en: "Stage 3: Malignant Cerebral Edema & Ventricular Compression" },
        summary: {
          fa: "اوج ادم مغزی در ۲۴ تا ۷۲ ساعت اول با فشردگی بطن جانبی و خطر فتق مغزی.",
          en: "Peak vasogenic/cytotoxic edema compresses ipsilateral lateral ventricle with herniation risk.",
        },
      },
    ],
    organEffects: [
      {
        fa: "شریان مغزی میانی و قدامی (محل انسداد)",
        en: "Middle & Anterior Cerebral Arteries (Occlusion)",
        male: ["middle_cerebral_artery_m1_segment_l", "anterior_cerebral_artery_l", "anterior_cerebral_artery_r"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "stenosis",
            severity: 0.86,
            scaleMultiplier: 0.9,
            mechanism: {
              fa: "انسداد حاد سگمان M1 شریان مغزی میانی و کاهش شدید پرفیوژن نیمکره چپ.",
              en: "Acute M1 middle cerebral artery occlusion halting distal hemispheric perfusion.",
            },
          },
          2: {
            kind: "ischemia",
            severity: 0.94,
            scaleMultiplier: 0.88,
            mechanism: {
              fa: "انسداد پایدار عروقی و تثبیت هسته انفارکتوس ایسکمیک.",
              en: "Sustained arterial occlusion with established core infarction.",
            },
          },
          3: {
            kind: "ischemia",
            severity: 0.98,
            scaleMultiplier: 0.86,
            mechanism: {
              fa: "اختلال کامل جریان در قلمرو شریان مغزی میانی و خطر تبدیل خونریزی‌دهنده.",
              en: "Complete MCA territory shutdown with risk of hemorrhagic transformation.",
            },
          },
        },
      },
      {
        fa: "جسم پینه‌ای (پارانشیم درگیر و ادم)",
        en: "Corpus Callosum (Parenchymal Edema)",
        male: ["corpus_callosum"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          2: {
            kind: "ischemia",
            severity: 0.78,
            scaleMultiplier: 1.07,
            surfacePattern: "edematous",
            mechanism: {
              fa: "ادم سیتوتوکسیک و آسیب الیاف رابط بین‌نیمکره‌ای (+۷٪ تورم).",
              en: "Cytotoxic parenchymal edema injuring interhemispheric fibers (+7%).",
            },
          },
          3: {
            kind: "ischemia",
            severity: 0.92,
            scaleMultiplier: 1.14,
            surfacePattern: "edematous",
            mechanism: {
              fa: "تورم شدید مغزی (+۱۴٪) و اثر توده‌ای روی خط وسط.",
              en: "Severe cerebral edema (+14%) exerting midline mass effect.",
            },
          },
        },
      },
      {
        fa: "بطن‌های جانبی (فشردگی ناشی از ادم)",
        en: "Lateral Ventricles (Mass-Effect Compression)",
        male: ["lateral_ventricle_l"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "stenosis",
            severity: 0.74,
            scaleMultiplier: 0.82,
            mechanism: {
              fa: "فشردگی بطن جانبی چپ (-۱۸٪) در اثر ادم بدخیم نیمکره و خطر فتق.",
              en: "Effacement of ipsilateral lateral ventricle (-18%) from malignant hemispheric edema.",
            },
          },
        },
      },
    ],
  },

  "alzheimers-disease": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: آتروفی خفیف هیپوکامپ (اختلال شناختی خفیف)", en: "Stage 1: Early Hippocampal Atrophy (MCI)" },
        summary: {
          fa: "رسوب اولیه پلاک‌های بتا-آمیلوئید و کلافه‌های تاو در هیپوکامپ با اختلال حافظه کوتاه‌مدت.",
          en: "Early amyloid-beta plaques and tau tangles initiate hippocampal volume loss and short-term memory deficit.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: آتروفی متوسط هیپوکامپ + اتساع جبرانی بطن‌ها", en: "Stage 2: Moderate Hippocampal Shrinkage & Ex-Vacuo Ventriculomegaly" },
        summary: {
          fa: "کوچک‌شدن دوطرفه هیپوکامپ و بزرگ‌شدن بطن‌های جانبی (هیدروسفالی Ex-Vacuo).",
          en: "Bilateral hippocampal shrinkage accompanied by compensatory lateral ventricular enlargement.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: دمانس پیشرفته — آتروفی شدید هیپوکامپ و جسم پینه‌ای", en: "Stage 3: Severe Alzheimer's — Profound Hippocampal & Callosal Atrophy" },
        summary: {
          fa: "کاهش شدید حجم هیپوکامپ (-۲۶٪)، نازک‌شدن جسم پینه‌ای و اتساع بارز بطن‌های جانبی (+۲۴٪).",
          en: "Severe hippocampal atrophy (-26%), corpus callosum thinning, and marked ex-vacuo ventriculomegaly (+24%).",
        },
      },
    ],
    organEffects: [
      {
        fa: "هیپوکامپ چپ و راست (مرکز حافظه)",
        en: "Left & Right Hippocampus",
        male: ["hippocampus_l", "hippocampus_r"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "demyelination",
            severity: 0.48,
            scaleMultiplier: 0.93,
            mechanism: {
              fa: "از دست رفتن اولیه نورون‌های کولینرژیک هیپوکامپ (-۷٪ حجم).",
              en: "Early hippocampal neuronal/synaptic loss (-7% volume).",
            },
          },
          2: {
            kind: "atrophy",
            severity: 0.74,
            scaleMultiplier: 0.84,
            surfacePattern: "granular",
            mechanism: {
              fa: "آتروفی واضح هیپوکامپ (-۱۶٪) و افت پیش‌رونده حافظه اپیزودیک.",
              en: "Marked hippocampal shrinkage (-16%) causing progressive episodic memory loss.",
            },
          },
          3: {
            kind: "atrophy",
            severity: 0.94,
            scaleMultiplier: 0.74,
            surfacePattern: "granular",
            mechanism: {
              fa: "آتروفی شدید دوطرفه هیپوکامپ (-۲۶٪) در دمانس پیشرفته.",
              en: "Profound bilateral hippocampal atrophy (-26%) in severe dementia.",
            },
          },
        },
      },
      {
        fa: "بطن‌های جانبی (هیدروسفالی جبرانی Ex-Vacuo)",
        en: "Lateral Ventricles (Ex-Vacuo Enlargement)",
        male: ["lateral_ventricle_l", "lateral_ventricle_r"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          2: {
            kind: "dilation",
            severity: 0.56,
            scaleMultiplier: 1.14,
            mechanism: {
              fa: "اتساع ثانویه بطن‌های جانبی (+۱۴٪) به دنبال تحلیل بافت مغزی اطراف.",
              en: "Compensatory ex-vacuo ventricular enlargement (+14%) following parenchymal loss.",
            },
          },
          3: {
            kind: "dilation",
            severity: 0.82,
            scaleMultiplier: 1.24,
            mechanism: {
              fa: "ونترکولومگالی بارز (+۲۴٪) — نشانه کلاسیک MRI در آلزایمر پیشرفته.",
              en: "Pronounced ex-vacuo ventriculomegaly (+24%) — classic advanced Alzheimer's MRI hallmark.",
            },
          },
        },
      },
      {
        fa: "جسم پینه‌ای (نازک‌شدن ماده سفید رابط)",
        en: "Corpus Callosum (White-Matter Thinning)",
        male: ["corpus_callosum"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "demyelination",
            severity: 0.72,
            scaleMultiplier: 0.88,
            mechanism: {
              fa: "تحلیل الیاف رابط بین‌نیمکره‌ای (-۱۲٪) در اثر دژنراسیون گسترده قشر.",
              en: "Interhemispheric white-matter thinning (-12%) secondary to widespread cortical degeneration.",
            },
          },
        },
      },
    ],
  },

  "parkinsons-disease": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: دژنراسیون اولیه جسم سیاه (Hoehn-Yahr 1-2)", en: "Stage 1: Early Substantia Nigra Degeneration (Hoehn–Yahr 1–2)" },
        summary: {
          fa: "تجمع اجسام لویی (آلفا-سینوکلئین) و کاهش رنگدانه نورون‌های دوپامینرژیک مغز میانی.",
          en: "Alpha-synuclein Lewy bodies cause early nigrostriatal dopaminergic neuron loss in the midbrain.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: درگیری دوطرفه مغز میانی و پایه پایک مغزی", en: "Stage 2: Bilateral Midbrain & Nigrostriatal Pathway Loss" },
        summary: {
          fa: "از بین رفتن بیش از ۶۰٪ نورون‌های دوپامینرژیک ← برادیکینزی، سفتی چرخ‌دنده‌ای و لرزش استراحت.",
          en: ">60% dopaminergic neuron loss triggers classic bradykinesia, cogwheel rigidity, and resting tremor.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: پارکینسون پیشرفته — درگیری هسته دم‌دار و ساقه مغز", en: "Stage 3: Advanced Parkinson's — Striatal & Brainstem Involvement" },
        summary: {
          fa: "آتروفی مغز میانی همراه با اختلال شدید مدار استریاتوم (هسته دم‌دار) و ناپایداری وضعیتی.",
          en: "Midbrain atrophy with severe caudate/striatal circuit dysfunction and postural instability.",
        },
      },
    ],
    organEffects: [
      {
        fa: "مغز میانی و پایه پایک مغزی (جسم سیاه)",
        en: "Midbrain & Cerebral Peduncle (Substantia Nigra)",
        male: ["midbrain_l", "midbrain_r", "base_of_peduncle_l", "base_of_peduncle_r"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "demyelination",
            severity: 0.54,
            scaleMultiplier: 0.96,
            mechanism: {
              fa: "رنگ‌پریدگی اولیه جسم سیاه و تشکیل اجسام لویی در مغز میانی.",
              en: "Early substantia nigra depigmentation and alpha-synuclein Lewy bodies.",
            },
          },
          2: {
            kind: "demyelination",
            severity: 0.78,
            scaleMultiplier: 0.92,
            mechanism: {
              fa: "تخریب دوطرفه نورون‌های دوپامینرژیک مغز میانی (-۸٪) و افت شدید دوپامین.",
              en: "Bilateral nigrostriatal degeneration (-8%) causing overt motor triad.",
            },
          },
          3: {
            kind: "atrophy",
            severity: 0.92,
            scaleMultiplier: 0.87,
            surfacePattern: "granular",
            mechanism: {
              fa: "آتروفی پیشرفته مغز میانی (-۱۳٪) با اختلال شدید حرکتی و اتونوم.",
              en: "Advanced midbrain atrophy (-13%) with severe motor and autonomic impairment.",
            },
          },
        },
      },
      {
        fa: "هسته دم‌دار (اختلال مدار استریاتوم)",
        en: "Caudate Nucleus (Striatal Dopamine Depletion)",
        male: ["caudate_nucleus_l", "caudate_nucleus_r"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "demyelination",
            severity: 0.72,
            scaleMultiplier: 0.92,
            mechanism: {
              fa: "کاهش ورودی دوپامینرژیک از جسم سیاه به استریاتوم (هسته دم‌دار) ← مهار بیش‌ازحد تالاموس حرکتی.",
              en: "Striatal dopamine depletion in caudate nucleus disrupting basal ganglia motor loops.",
            },
          },
        },
      },
    ],
  },

  "acute-meningitis": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: پرخونی عروق مننژ و التهاب اولیه", en: "Stage 1: Meningeal Vascular Hyperemia" },
        summary: {
          fa: "تکثیر باکتری در مایع مغزی-نخاعی، گشادی عروق مننژ میانی و شروع تب و سردرد شدید.",
          en: "CSF bacterial proliferation triggers meningeal vascular congestion, fever, and headache.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: اگزودای چرکی مننژ و سفتی گردن", en: "Stage 2: Purulent Leptomeningeal Exudate" },
        summary: {
          fa: "التهاب چرکی گسترده سخت‌شامه و پرده‌های نخاعی همراه با علامت کرنیگ و برودزینسکی مثبت.",
          en: "Dense purulent exudate inflaming meninges and spinal dura with nuchal rigidity.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: افزایش شدید ICP، واسکولیت و هیدروسفالی حاد", en: "Stage 3: Raised ICP, Infectious Vasculitis & Acute Hydrocephalus" },
        summary: {
          fa: "انسداد جذب CSF (اتساع بطن‌های جانبی)، ترومبوز عروق مننژ و خطر فتق مغزی.",
          en: "Impaired CSF resorption (acute hydrocephalus), meningeal vasculitis, and herniation risk.",
        },
      },
    ],
    organEffects: [
      {
        fa: "سخت‌شامه نخاعی و پرده‌های مننژ",
        en: "Spinal Dura & Meningeal Coverings",
        male: ["spinal_dura"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.6,
            surfacePattern: "edematous",
            mechanism: {
              fa: "التهاب حاد اولیه پرده‌های مننژ و افزایش نفوذپذیری سد خونی-مغزی.",
              en: "Early acute meningeal inflammation and blood-brain barrier breakdown.",
            },
          },
          2: {
            kind: "inflammation",
            severity: 0.86,
            scaleMultiplier: 1.06,
            surfacePattern: "edematous",
            mechanism: {
              fa: "ارتشاح اگزودای چرکی گسترده در فضای ساب‌آراکنوئید و مننژ.",
              en: "Diffuse purulent subarachnoid/meningeal exudate causing meningismus.",
            },
          },
          3: {
            kind: "inflammation",
            severity: 0.96,
            scaleMultiplier: 1.1,
            surfacePattern: "edematous",
            mechanism: {
              fa: "التهاب شدید مننژ با چسبندگی فیبرینی و اختلال شدید جریان CSF.",
              en: "Severe fibrinous meningeal inflammation obstructing CSF circulation.",
            },
          },
        },
      },
      {
        fa: "شریان‌های مننژ میانی",
        en: "Middle Meningeal Arteries",
        male: ["middle_meningeal_artery_l", "middle_meningeal_artery_r"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "dilation",
            severity: 0.58,
            scaleMultiplier: 1.12,
            mechanism: {
              fa: "پرخونی و اتساع التهابی عروق مننژ (+۱۲٪).",
              en: "Inflammatory hyperemia and meningeal vessel engorgement (+12%).",
            },
          },
          2: {
            kind: "inflammation",
            severity: 0.8,
            scaleMultiplier: 1.16,
            mechanism: {
              fa: "پری‌واسکولیت التهابی عروق مننژ و تشدید ادم وازوژنیک.",
              en: "Inflammatory perivasculitis accelerating vasogenic edema.",
            },
          },
          3: {
            kind: "stenosis",
            severity: 0.88,
            mechanism: {
              fa: "واسکولیت عفونی و خطر ترومبوز عروق مغزی/مننژی.",
              en: "Infectious vasculitis predisposing to arterial/venous thrombosis.",
            },
          },
        },
      },
      {
        fa: "بطن‌های جانبی (هیدروسفالی حاد و افزایش ICP)",
        en: "Lateral Ventricles (Acute Communicating Hydrocephalus)",
        male: ["lateral_ventricle_l", "lateral_ventricle_r"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "effusion",
            severity: 0.82,
            scaleMultiplier: 1.2,
            mechanism: {
              fa: "انسداد پرزهای آراکنوئید توسط اگزودای چرکی ← اتساع حاد بطن‌ها (+۲۰٪) و افزایش ICP.",
              en: "Purulent obstruction of arachnoid granulations → acute hydrocephalus (+20%) and raised ICP.",
            },
          },
        },
      },
    ],
  },

  "subarachnoid-hemorrhage": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: پارگی آنوریسم توتی در حلقه ویلیس", en: "Stage 1: Berry Aneurysm Rupture in Circle of Willis" },
        summary: {
          fa: "نشت پرفشار خون شریانی از دوشاخه شریان مغزی قدامی/میانی با سردرد رعدآسا (Thunderclap).",
          en: "High-pressure arterial rupture at Circle of Willis bifurcations causing thunderclap headache.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: انتشار خون در فضای زیرعنکبوتیه و سخت‌شامه", en: "Stage 2: Diffuse Subarachnoid Blood & Meningeal Irritation" },
        summary: {
          fa: "پرشدن سیسترن‌های قاعده‌ای و غلاف نخاعی از خون همراه با تحریک شدید مننژ و افزایش ICP.",
          en: "Blood fills basal cisterns and spinal subarachnoid space, causing severe meningismus.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: وازواسپاسم تأخیری (روز ۴ تا ۱۴) + هیدروسفالی حاد", en: "Stage 3: Delayed Cerebral Vasospasm & Acute Hydrocephalus" },
        summary: {
          fa: "انقباض شدید شریان‌های مغزی در پاسخ به هموگلوبین تجزیه‌شده (ایسکمی ثانویه) و انسداد جریان CSF.",
          en: "Oxyhemoglobin triggers severe delayed arterial vasospasm (secondary stroke) and acute hydrocephalus.",
        },
      },
    ],
    organEffects: [
      {
        fa: "شریان‌های مغزی میانی و قدامی (حلقه ویلیس)",
        en: "Middle & Anterior Cerebral Arteries (Circle of Willis)",
        male: ["middle_cerebral_artery_m1_segment_l", "anterior_cerebral_artery_l"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "hemorrhage",
            severity: 0.9,
            scaleMultiplier: 1.18,
            mechanism: {
              fa: "پارگی حاد آنوریسم ساکولار (Berry) در حلقه ویلیس (+۱۸٪ اتساع آنوریسمال).",
              en: "Acute saccular berry aneurysm rupture along Circle of Willis (+18%).",
            },
          },
          2: {
            kind: "hemorrhage",
            severity: 0.96,
            scaleMultiplier: 1.15,
            mechanism: {
              fa: "خونریزی شریانی فعال زیرعنکبوتیه با خطر بالای خونریزی مجدد در ۲۴ ساعت اول.",
              en: "Active subarachnoid hemorrhage with high 24-hour rebleeding risk.",
            },
          },
          3: {
            kind: "stenosis",
            severity: 0.92,
            scaleMultiplier: 0.8,
            mechanism: {
              fa: "وازواسپاسم شدید تأخیری (-۲۰٪ قطر شریان) ← ایسکمی تأخیری مغز.",
              en: "Severe delayed cerebral vasospasm (-20% lumen) causing secondary ischemic stroke.",
            },
          },
        },
      },
      {
        fa: "سخت‌شامه و فضای زیرعنکبوتیه نخاعی",
        en: "Spinal Dura & Subarachnoid Space",
        male: ["spinal_dura"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          2: {
            kind: "hemorrhage",
            severity: 0.84,
            mechanism: {
              fa: "گسترش خون زیرعنکبوتیه به طول کانال نخاعی (گزانتوکرومی در LP و سفتی گردن).",
              en: "Subarachnoid blood tracking down the spinal canal (xanthochromia & meningismus).",
            },
          },
          3: {
            kind: "hemorrhage",
            severity: 0.88,
            mechanism: {
              fa: "التهاب شیمیایی مننژ ناشی از محصولات تخریب خون.",
              en: "Chemical meningitis driven by blood breakdown products.",
            },
          },
        },
      },
      {
        fa: "بطن‌های جانبی (هیدروسفالی حاد)",
        en: "Lateral Ventricles (Acute Hydrocephalus)",
        male: ["lateral_ventricle_l", "lateral_ventricle_r"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "effusion",
            severity: 0.84,
            scaleMultiplier: 1.22,
            mechanism: {
              fa: "انسداد مسیر تخلیه CSF توسط لخته‌های خون ← اتساع حاد بطن‌ها (+۲۲٪) و افت هوشیاری.",
              en: "Blood clots obstructing CSF outflow → acute hydrocephalus (+22%) and coma risk.",
            },
          },
        },
      },
    ],
  },

  "multiple-sclerosis": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: نوریت اپتیک اولیه (سندرم منفرد بالینی)", en: "Stage 1: Clinically Isolated Optic Neuritis" },
        summary: {
          fa: "التهاب و دمیلیناسیون حاد خودایمنی در عصب و کیاسمای بینایی با تاری دید دردناک.",
          en: "Autoimmune demyelination of optic nerve/chiasm causing painful monocular visual loss.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: MS عودکننده-فروکش‌کننده (پلاک‌های بینایی و نخاع)", en: "Stage 2: Relapsing-Remitting MS (Optic & Spinal Plaques)" },
        summary: {
          fa: "پلاک‌های متعدد دمیلیناسیون در کیاسمای بینایی، نخاع و ماده سفید رابط (نشانه لرمیت و ضعف).",
          en: "Disseminated demyelinating plaques across optic chiasm, spinal cord, and corpus callosum.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: MS پیش‌رونده ثانویه — گلیوز و آتروفی آکسونی", en: "Stage 3: Secondary Progressive MS — Gliosis & Axonal Atrophy" },
        summary: {
          fa: "پلاک‌های اسکلروتیک مزمن و تحلیل آکسونی در نخاع و جسم پینه‌ای همراه با اسپاستیسیتی.",
          en: "Chronic gliotic scars and axonal atrophy across spinal cord and corpus callosum.",
        },
      },
    ],
    organEffects: [
      {
        fa: "کیاسما و اعصاب بینایی",
        en: "Optic Chiasm & Optic Nerves",
        male: ["optic_chiasm_l", "optic_chiasm_r", "optic_nerve_ii_l", "optic_nerve_ii_r"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.64,
            scaleMultiplier: 1.06,
            surfacePattern: "edematous",
            mechanism: {
              fa: "نوریت اپتیک حاد: ادم و تخریب غلاف میلین مسیر بینایی.",
              en: "Acute optic neuritis: inflammatory edema and myelin breakdown.",
            },
          },
          2: {
            kind: "demyelination",
            severity: 0.8,
            mechanism: {
              fa: "پلاک‌های فعال دمیلیناسیون در کیاسما و عصب بینایی ← افت سرعت هدایت بینایی.",
              en: "Active demyelinating plaques delaying visual evoked conduction.",
            },
          },
          3: {
            kind: "atrophy",
            severity: 0.88,
            scaleMultiplier: 0.88,
            mechanism: {
              fa: "آتروفی مزمن عصب بینایی (-۱۲٪) پس از حملات مکرر نوریت اپتیک.",
              en: "Chronic optic nerve atrophy (-12%) following recurrent demyelination.",
            },
          },
        },
      },
      {
        fa: "شاخ قدامی و خلفی نخاع",
        en: "Anterior & Posterior Horns of Spinal Cord",
        male: ["anterior_horn_of_spinal_cord", "posterior_horn_of_spinal_cord"],
        female: [],
        role: "primary",
        byStage: {
          2: {
            kind: "demyelination",
            severity: 0.78,
            mechanism: {
              fa: "پلاک‌های نخاعی ← اختلال حسی، ضعف اندام‌ها و علامت لرمیت.",
              en: "Spinal cord demyelinating plaques causing sensory deficits, weakness, and Lhermitte sign.",
            },
          },
          3: {
            kind: "fibrosis",
            severity: 0.9,
            scaleMultiplier: 0.9,
            surfacePattern: "granular",
            mechanism: {
              fa: "اسکلروز گلیال و آتروفی نخاعی (-۱۰٪) در مرحله پیش‌رونده ثانویه.",
              en: "Gliotic scarring and spinal cord atrophy (-10%) in secondary progressive MS.",
            },
          },
        },
      },
      {
        fa: "جسم پینه‌ای (پلاک‌های انگشت داوسون)",
        en: "Corpus Callosum (Dawson's Fingers)",
        male: ["corpus_callosum"],
        female: [],
        role: "primary",
        byStage: {
          2: {
            kind: "demyelination",
            severity: 0.7,
            mechanism: {
              fa: "ضایعات دوربطنی و جسم پینه‌ای (Dawson's Fingers) در MRI.",
              en: "Periventricular and callosal demyelinating plaques (Dawson's fingers).",
            },
          },
          3: {
            kind: "atrophy",
            severity: 0.84,
            scaleMultiplier: 0.88,
            mechanism: {
              fa: "نازک‌شدن جسم پینه‌ای (-۱۲٪) و افت سرعت پردازش شناختی.",
              en: "Progressive callosal thinning (-12%) correlating with cognitive slowing.",
            },
          },
        },
      },
    ],
  },

  "bells-palsy": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: ادم خفیف غلاف عصب هفتم (نوروپراکسی)", en: "Stage 1: Mild Facial Nerve Edema (Neurapraxia)" },
        summary: {
          fa: "التهاب ویروسی (اغلب HSV-1) در کانال استخوانی فالوپ و ضعف خفیف یک‌طرفه عضلات صورت.",
          en: "Viral-triggered CN VII sheath edema inside the bony facial canal causing mild paresis.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: التهاب و فشردگی بارز عصب فاسیال (فلج کامل)", en: "Stage 2: Marked CN VII Compression & Complete Hemifacial Palsy" },
        summary: {
          fa: "بلوک هدایت عصبی باعث افتادگی ابرو، ناتوانی در بستن پلک و افتادگی گوشه دهان می‌شود.",
          en: "Conduction block causes complete ipsilateral upper and lower facial paralysis.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: آسیب آکسونی شدید + خشکی قرنیه ثانویه", en: "Stage 3: Severe Axonotmesis & Exposure Keratopathy Risk" },
        summary: {
          fa: "ایسکمی فشاری آکسون عصب هفتم همراه با خطر زخم قرنیه به دلیل بسته نشدن پلک (لاگوفتالموس).",
          en: "Compressive axonal ischemia plus secondary corneal exposure dryness from lagophthalmos.",
        },
      },
    ],
    organEffects: [
      {
        fa: "عصب مغزی هفتم (عصب فاسیال)",
        en: "Facial Nerve (CN VII)",
        male: ["facial_nerve_vii_l", "facial_nerve_vii_r"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.54,
            scaleMultiplier: 1.08,
            surfacePattern: "edematous",
            mechanism: {
              fa: "ادم اولیه غلاف عصب هفتم در کانال استخوانی (+۸٪).",
              en: "Early CN VII sheath swelling within the narrow bony facial canal (+8%).",
            },
          },
          2: {
            kind: "inflammation",
            severity: 0.82,
            scaleMultiplier: 1.18,
            surfacePattern: "edematous",
            mechanism: {
              fa: "فشردگی التهابی شدید عصب (+۱۸٪ تورم) ← فلج یک‌طرفه کل نیمه صورت و پیشانی.",
              en: "Severe inflammatory nerve entrapment (+18%) causing full LMN hemifacial palsy.",
            },
          },
          3: {
            kind: "ischemia",
            severity: 0.9,
            scaleMultiplier: 1.14,
            mechanism: {
              fa: "ایسکمی فشاری و دژنراسیون آکسونی والرین با ریسک بهبود ناقص یا سین‌کینزی.",
              en: "Compressive axonal ischemia risking incomplete recovery or synkinesis.",
            },
          },
        },
      },
      {
        fa: "قرنیه (خشکی ناشی از باز ماندن پلک)",
        en: "Cornea (Exposure Keratopathy Risk)",
        male: ["cornea_l"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "inflammation",
            severity: 0.62,
            mechanism: {
              fa: "فلج عضله حلقوی چشم ← بسته نشدن کامل پلک و خطر التهاب و زخم قرنیه.",
              en: "Orbicularis oculi paralysis → incomplete eyelid closure and corneal exposure injury.",
            },
          },
        },
      },
    ],
  },

  "carpal-tunnel-syndrome": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: فشار متناوب عصب مدین (گزگز شبانه)", en: "Stage 1: Intermittent Median Nerve Compression" },
        summary: {
          fa: "تورم سینوویال مچ دست سبب افزایش فشار در تونل کارپال و پارستزی شبانه انگشتان ۱ تا ۳ می‌شود.",
          en: "Elevated carpal tunnel pressure causes nocturnal paresthesias in digits 1–3.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: ادم و دمیلیناسیون موضعی عصب مدین", en: "Stage 2: Persistent Nerve Edema & Focal Demyelination" },
        summary: {
          fa: "فشردگی پایدار عصب با نشانه تینل و فالن مثبت و افت سرعت هدایت حسی در EMG/NCV.",
          en: "Sustained median entrapment with positive Tinel/Phalen signs and slowed sensory NCV.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: آسیب آکسونی مزمن و آتروفی عضلات تنار", en: "Stage 3: Severe Chronic Entrapment & Axonal Loss" },
        summary: {
          fa: "تنگی شدید و فیبروز کپسول مچ دست، ایسکمی عصب مدین و تحلیل برجستگی تنار شست.",
          en: "Severe chronic entrapment causing median axonal loss and thenar eminence atrophy.",
        },
      },
    ],
    organEffects: [
      {
        fa: "کپسول مفصل مچ دست (سینووییت و تنگی تونل)",
        en: "Radiocarpal Joint Capsule (Tunnel Narrowing)",
        male: ["articular_capsule_of_radiocarpal_joint_l", "articular_capsule_of_radiocarpal_joint_r"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.5,
            scaleMultiplier: 1.06,
            surfacePattern: "edematous",
            mechanism: {
              fa: "تورم بافت نرم و افزایش فشار داخل کانال مچ دست (+۶٪).",
              en: "Soft-tissue swelling raising intracarpal tunnel pressure (+6%).",
            },
          },
          2: {
            kind: "stenosis",
            severity: 0.74,
            scaleMultiplier: 1.1,
            mechanism: {
              fa: "ضخیم‌شدن بافت سینوویال و تنگی مکانیکی تونل کارپال (+۱۰٪).",
              en: "Synovial thickening narrowing available carpal tunnel space (+10%).",
            },
          },
          3: {
            kind: "fibrosis",
            severity: 0.86,
            scaleMultiplier: 1.12,
            surfacePattern: "granular",
            mechanism: {
              fa: "فیبروز مزمن رباط عرضی و کپسول مچ دست.",
              en: "Chronic fibrotic thickening of retinacular and capsular tissues.",
            },
          },
        },
      },
      {
        fa: "عصب مدین (فشردگی و دمیلیناسیون)",
        en: "Median Nerve (Entrapment & Demyelination)",
        male: ["median_nerve_l", "median_nerve_r"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.48,
            mechanism: {
              fa: "اختلال گذرای میکروسیرکولاسیون عصب مدین در فلکشن مچ.",
              en: "Transient median nerve microvascular compression during wrist flexion.",
            },
          },
          2: {
            kind: "demyelination",
            severity: 0.78,
            scaleMultiplier: 1.08,
            mechanism: {
              fa: "ادم پرینورال و دمیلیناسیون سگمنتال عصب مدین.",
              en: "Perineural edema and focal segmental demyelination.",
            },
          },
          3: {
            kind: "atrophy",
            severity: 0.9,
            scaleMultiplier: 0.88,
            mechanism: {
              fa: "تحلیل آکسونی شدید عصب مدین (-۱۲٪) ← بی‌حسی دائم و آتروفی تنار.",
              en: "Severe axonal loss (-12%) causing permanent sensory deficit and thenar wasting.",
            },
          },
        },
      },
    ],
  },

  glaucoma: {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: افزایش فشار داخل چشم (هیپرتانسیون چشمی)", en: "Stage 1: Elevated Intraocular Pressure (IOP > 21 mmHg)" },
        summary: {
          fa: "اختلال تخلیه زلالیه از شبکه ترابکولار باعث افزایش فشار در اتاق قدامی چشم می‌شود.",
          en: "Impaired trabecular aqueous outflow elevates anterior chamber pressure.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: ادم قرنیه و آسیب اولیه عصب بینایی", en: "Stage 2: Corneal Stress & Early Optic Disc Cupping" },
        summary: {
          fa: "فشار مداوم بر قرنیه (دیدن هاله دور نور) و شروع فشردگی شریان مرکزی شبکیه و دیسک بینایی.",
          en: "Sustained pressure causes corneal halo edema and progressive optic disc cupping.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: نوروپاتی پیشرفته گلوکومی (دید تونلی / نابینایی)", en: "Stage 3: Advanced Glaucomatous Optic Neuropathy" },
        summary: {
          fa: "ایسکمی مزمن شریان مرکزی شبکیه و آتروفی شدید عصب بینایی با از دست رفتن میدان دید محیطی.",
          en: "Chronic optic nerve head ischemia and atrophy producing tunnel vision or blindness.",
        },
      },
    ],
    organEffects: [
      {
        fa: "اتاق قدامی چشم (تجمع زلالیه پرفشار)",
        en: "Anterior Chamber of Eyeball (Elevated IOP)",
        male: ["anterior_chamber_of_eyeball_l", "anterior_chamber_of_eyeball_r"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "effusion",
            severity: 0.56,
            scaleMultiplier: 1.06,
            mechanism: {
              fa: "انسداد نسبی تخلیه زلالیه و افزایش فشار اتاق قدامی (+۶٪).",
              en: "Reduced aqueous outflow raising anterior chamber pressure (+6%).",
            },
          },
          2: {
            kind: "effusion",
            severity: 0.8,
            scaleMultiplier: 1.12,
            surfacePattern: "edematous",
            mechanism: {
              fa: "فشار بالای داخل چشم (+۱۲٪) با خطر انسداد زاویه حاد.",
              en: "Markedly elevated IOP (+12%) stressing ocular structures.",
            },
          },
          3: {
            kind: "hypertrophy",
            severity: 0.92,
            scaleMultiplier: 1.16,
            mechanism: {
              fa: "فشار بحرانی داخل کره چشم (+۱۶٪) و تخریب پیش‌رونده الیاف گانگلیونی.",
              en: "Critical intraocular pressure (+16%) accelerating retinal ganglion cell death.",
            },
          },
        },
      },
      {
        fa: "قرنیه (ادم فشاری و هاله دور نور)",
        en: "Cornea (Pressure-Induced Edema)",
        male: ["cornea_l", "cornea_r"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          2: {
            kind: "effusion",
            severity: 0.64,
            surfacePattern: "edematous",
            mechanism: {
              fa: "ادم استرومای قرنیه ناشی از فشار بالا ← تاری دید و هاله رنگین‌کمانی.",
              en: "Pressure-induced corneal edema producing colored halos around lights.",
            },
          },
          3: {
            kind: "effusion",
            severity: 0.8,
            surfacePattern: "edematous",
            mechanism: {
              fa: "کدورت و ادم شدید قرنیه در حملات فشار بالای چشم.",
              en: "Severe corneal haziness and edema during high-IOP spikes.",
            },
          },
        },
      },
      {
        fa: "شریان مرکزی شبکیه و عصب بینایی (آتروفی گلوکومی)",
        en: "Central Retinal Artery & Optic Nerve (Glaucomatous Atrophy)",
        male: ["central_retinal_artery_l", "optic_nerve_ii_l", "optic_nerve_ii_r"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "ischemia",
            severity: 0.9,
            scaleMultiplier: 0.86,
            mechanism: {
              fa: "ایسکمی سر عصب بینایی و افزایش نسبت Cup-to-Disc ← آتروفی (-۱۴٪) و دید تونلی.",
              en: "Optic nerve head ischemia and cupping → irreversible nerve atrophy (-14%).",
            },
          },
        },
      },
    ],
  },

  cataract: {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: اسکلروز هسته‌ای اولیه عدسی", en: "Stage 1: Early Nuclear Sclerosis" },
        summary: {
          fa: "تجمع پروتئین‌های کریستالین و زردشدن خفیف عدسی با کاهش کنتراست در نور کم.",
          en: "Early crystallin protein aggregation causing mild lens yellowing and glare.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: کاتاراکت پیش‌رونده و تورم عدسی (Intumescent)", en: "Stage 2: Progressive Opacification & Lens Swelling" },
        summary: {
          fa: "کدرشدن واضح عدسی و جذب آب (تورم خفیف عدسی) همراه با افت محسوس حدت بینایی.",
          en: "Dense lens clouding and osmotic hydration modestly thickening the lens.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: کاتاراکت رسیده/سخت (Mature / Hypermature)", en: "Stage 3: Mature Dense Fibrotic Cataract" },
        summary: {
          fa: "کدورت کامل و سفت عدسی (لکوکوریا) و خطر فشار به اتاق قدامی (گلوکوم فاکومورفیک).",
          en: "Complete dense lens opacification (leukocoria) with phacomorphic angle-crowding risk.",
        },
      },
    ],
    organEffects: [
      {
        fa: "عدسی چشم چپ و راست",
        en: "Left & Right Crystalline Lens",
        male: ["lens_l", "lens_r"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "steatosis",
            severity: 0.45,
            scaleMultiplier: 1.03,
            mechanism: {
              fa: "زردشدن و کدورت اولیه هسته عدسی.",
              en: "Early nuclear yellowing and mild light scattering.",
            },
          },
          2: {
            kind: "fibrosis",
            severity: 0.74,
            scaleMultiplier: 1.1,
            surfacePattern: "granular",
            mechanism: {
              fa: "کدورت پیش‌رونده و تورم اسموتیک عدسی (+۱۰٪) با کاهش شدید دید شب.",
              en: "Progressive opacification and intumescent swelling (+10%).",
            },
          },
          3: {
            kind: "fibrosis",
            severity: 0.94,
            scaleMultiplier: 1.14,
            surfacePattern: "calcified",
            mechanism: {
              fa: "کاتاراکت کامل و متراکم (+۱۴٪) — نیازمند جراحی فاکوامولسیفیکاسیون و لنز IOL.",
              en: "Mature dense cataract (+14%) requiring phacoemulsification and IOL implant.",
            },
          },
        },
      },
      {
        fa: "اتاق قدامی (کم‌عمقی فاکومورفیک)",
        en: "Anterior Chamber (Phacomorphic Crowding)",
        male: ["anterior_chamber_of_eyeball_l", "anterior_chamber_of_eyeball_r"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "stenosis",
            severity: 0.56,
            scaleMultiplier: 0.92,
            mechanism: {
              fa: "تورم عدسی کاتاراکتی ← کم‌عمق شدن اتاق قدامی (-۸٪) و خطر افزایش فشار چشم.",
              en: "Swollen cataractous lens crowding the anterior chamber (-8%).",
            },
          },
        },
      },
    ],
  },

  // ==========================================
  // SKELETAL (2)
  // ==========================================
  "osteoarthritis-hip-knee": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: ساییدگی اولیه غضروف مفصلی (KL Grade 1-2)", en: "Stage 1: Early Cartilage Fibrillation (KL Grade 1–2)" },
        summary: {
          fa: "ترک‌خوردگی غضروف هیالن و شروع باریک‌شدن فضای مفصل ران و زانو با درد پس از فعالیت.",
          en: "Hyaline cartilage fibrillation and mild joint-space narrowing with load-bearing ache.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: اسکلروز زیرغضروفی و خار استخوانی (KL Grade 3)", en: "Stage 2: Subchondral Sclerosis & Osteophytes (KL Grade 3)" },
        summary: {
          fa: "تراکم استخوان زیرغضروفی، تشکیل استئوفیت‌های حاشیه‌ای و کشیدگی رباط سر فمور.",
          en: "Subchondral bone sclerosis, marginal osteophytes, and ligamentous stress.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: آرتروز شدید استخوان-روی-استخوان (KL Grade 4)", en: "Stage 3: End-Stage Bone-on-Bone OA (KL Grade 4)" },
        summary: {
          fa: "محوشدن کامل غضروف، کیست‌های ساب‌کندرال، بدشکلی سر فمور و خشکی شدید مفصل.",
          en: "Complete cartilage loss, subchondral cysts, eburnation, and severe mechanical deformity.",
        },
      },
    ],
    organEffects: [
      {
        fa: "استخوان ران (سر و کندیل‌های فمور)",
        en: "Femur (Articular Head & Condyles)",
        male: ["femur_l", "femur_r"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "fibrosis",
            severity: 0.48,
            surfacePattern: "granular",
            mechanism: {
              fa: "تخریب اولیه غضروف مفصلی و زبری سطح مفصلی فمور.",
              en: "Early articular cartilage wear and surface fibrillation.",
            },
          },
          2: {
            kind: "fibrosis",
            severity: 0.74,
            scaleMultiplier: 1.03,
            surfacePattern: "nodular",
            mechanism: {
              fa: "اسکلروز ساب‌کندرال و رشد استئوفیت‌های حاشیه‌ای در مفاصل ران و زانو.",
              en: "Subchondral sclerosis and marginal osteophyte formation.",
            },
          },
          3: {
            kind: "fibrosis",
            severity: 0.92,
            scaleMultiplier: 1.05,
            surfacePattern: "calcified",
            mechanism: {
              fa: "سایش استخوان-روی-استخوان (Eburnation) و بدشکلی پیشرفته مفصل نیازمند آرتروپلاستی.",
              en: "Severe bone-on-bone eburnation and osteophytic deformity requiring arthroplasty.",
            },
          },
        },
      },
      {
        fa: "رباط سر استخوان ران (التهاب و فیبروز)",
        en: "Ligament of Head of Femur",
        male: ["ligament_of_head_of_femur_l", "ligament_of_head_of_femur_r"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          2: {
            kind: "inflammation",
            severity: 0.62,
            mechanism: {
              fa: "فشار مکانیکی غیرطبیعی و التهاب رباط سر فمور.",
              en: "Abnormal mechanical load causing ligamentous microtrauma.",
            },
          },
          3: {
            kind: "fibrosis",
            severity: 0.84,
            scaleMultiplier: 0.92,
            mechanism: {
              fa: "دژنراسیون و کوتاه‌شدگی فیبروتیک رباط (-۸٪) همراه با محدودیت شدید دامنه حرکت.",
              en: "Fibrotic contracture (-8%) severely restricting hip range of motion.",
            },
          },
        },
      },
    ],
  },

  "lumbar-disc-herniation": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: برجستگی دیسک (Bulge / Protrusion)", en: "Stage 1: Lumbar Disc Bulge / Protrusion" },
        summary: {
          fa: "تضعیف حلقه فیبروز دیسک L4-L5 / L5-S1 با کمردرد مکانیکی موضعی بدون فشار شدید عصبی.",
          en: "Annular weakening and posterolateral disc bulge causing localized mechanical low-back pain.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: فتق اکستروژن و التهاب عصب سیاتیک (رادیکولوپاتی)", en: "Stage 2: Disc Extrusion & Sciatic Radiculopathy" },
        summary: {
          fa: "خروج هسته پالپوزوس و فشار مستقیم بر ریشه‌های عصب سیاتیک با درد تیرکشنده به پا (Lasègue مثبت).",
          en: "Nucleus pulposus extrusion compresses sciatic nerve roots, causing radiating leg pain.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: سکوئستراسیون وسیع و سندرم دم اسبی (Cauda Equina)", en: "Stage 3: Massive Sequestration & Cauda Equina Compression" },
        summary: {
          fa: "فشار شدید روی دم اسبی ← بی‌حسی زینی، بی‌اختیاری ادرار و اورژانس جراحی دکمپرشن.",
          en: "Severe central compression of cauda equina causing saddle anesthesia and urinary retention.",
        },
      },
    ],
    organEffects: [
      {
        fa: "دیسک‌های بین‌مهره‌ای L4-L5 و L5-S1",
        en: "Intervertebral Discs L4–L5 & L5–S1",
        male: ["intervertebral_disc_l4_l5", "intervertebral_disc_l5_s1"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.56,
            scaleMultiplier: 1.08,
            mechanism: {
              fa: "پارگی جزئی حلقه فیبروز و برجستگی اولیه دیسک (+۸٪).",
              en: "Partial annular fissure and posterior disc bulging (+8%).",
            },
          },
          2: {
            kind: "inflammation",
            severity: 0.84,
            scaleMultiplier: 1.16,
            surfacePattern: "nodular",
            mechanism: {
              fa: "بیرون‌زدگی هسته پالپوزوس به کانال نخاعی (+۱۶٪) و التهاب شیمیایی ریشه عصبی.",
              en: "Posterolateral nucleus extrusion (+16%) provoking chemical/mechanical radiculitis.",
            },
          },
          3: {
            kind: "inflammation",
            severity: 0.96,
            scaleMultiplier: 1.22,
            surfacePattern: "nodular",
            mechanism: {
              fa: "فتق مرکزی وسیع و قطعه جداشده (Sequestration +۲۲٪) در کانال کمری.",
              en: "Massive central extrusion/sequestration (+22%) obliterating the lumbar canal.",
            },
          },
        },
      },
      {
        fa: "عصب سیاتیک (رادیکولوپاتی فشاری)",
        en: "Sciatic Nerve (Compressive Radiculopathy)",
        male: ["sciatic_nerve_l", "sciatic_nerve_r"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          2: {
            kind: "inflammation",
            severity: 0.8,
            scaleMultiplier: 1.06,
            mechanism: {
              fa: "التهاب و فشردگی ریشه‌های L5/S1 عصب سیاتیک ← درد تیرکشنده خلف ران و ساق.",
              en: "Compressive radiculitis of L5/S1 sciatic roots causing radiating leg pain.",
            },
          },
          3: {
            kind: "ischemia",
            severity: 0.9,
            mechanism: {
              fa: "آسیب شدید ریشه حرکتی سیاتیک ← افتادگی مچ پا (Foot Drop) و ضعف رفلکس.",
              en: "Severe motor root ischemia causing foot drop and diminished reflexes.",
            },
          },
        },
      },
      {
        fa: "دم اسبی (سندرم کودا اکوئینا)",
        en: "Cauda Equina (Emergent Compression)",
        male: ["cauda_equina"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "ischemia",
            severity: 0.96,
            scaleMultiplier: 0.86,
            mechanism: {
              fa: "فشردگی بحرانی ریشه‌های دم اسبی (-۱۴٪) ← بی‌حسی زینی و اختلال اسفنکتر (جراحی فوری).",
              en: "Critical cauda equina compression (-14%) → saddle anesthesia & sphincter loss (emergent OR).",
            },
          },
        },
      },
    ],
  },

  // ==========================================
  // REPRODUCTIVE (4)
  // ==========================================
  "benign-prostatic-hyperplasia": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: هیپرپلازی ندولار خفیف پروستات (LUTS خفیف)", en: "Stage 1: Mild Nodular Prostatic Hyperplasia" },
        summary: {
          fa: "بزرگ‌شدن ناحیه انتقالی پروستات با تکرر ادرار شبانه (نوکتوری) و کاهش خفیف فشار جریان ادرار.",
          en: "Transition-zone nodular hyperplasia causing nocturia and mild urinary hesitancy.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: انسداد خروجی مثانه + هیپرتروفی جدار مثانه", en: "Stage 2: Bladder Outlet Obstruction & Detrusor Hypertrophy" },
        summary: {
          fa: "فشار پروستات بزرگ‌شده بر مجرای ادرار باعث ضخیم‌شدن ترابکولار و اتساع مثانه (باقیمانده ادراری) می‌شود.",
          en: "Marked BPH obstructs urethral outflow, driving detrusor hypertrophy and post-void residual urine.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: احتباس مزمن ادراری + هیدرویورتر و هیدرونفروز دوطرفه", en: "Stage 3: Chronic Retention + Bilateral Hydroureter & Hydronephrosis" },
        summary: {
          fa: "پس‌زدگی طولانی‌مدت ادرار به حالب‌ها و هر دو کلیه ← اتساع حالب‌ها، هیدرونفروز و نارسایی پس‌کلیوی.",
          en: "Chronic high bladder pressure transmits backward into ureters and kidneys, causing post-renal AKI.",
        },
      },
    ],
    organEffects: [
      {
        fa: "غده پروستات (هیپرپلازی ندولار)",
        en: "Prostate Gland (Nodular Hyperplasia)",
        male: ["prostate"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "hypertrophy",
            severity: 0.56,
            scaleMultiplier: 1.2,
            surfacePattern: "nodular",
            mechanism: {
              fa: "هیپرپلازی ندولار وابسته به DHT در ناحیه انتقالی پروستات (+۲۰٪).",
              en: "DHT-driven transition-zone nodular enlargement (+20%).",
            },
          },
          2: {
            kind: "hypertrophy",
            severity: 0.8,
            scaleMultiplier: 1.38,
            surfacePattern: "nodular",
            mechanism: {
              fa: "بزرگ‌شدگی بارز پروستات (+۳۸٪) و تنگی شدید مجرای ادراری پروستاتی.",
              en: "Marked prostatic enlargement (+38%) compressing the prostatic urethra.",
            },
          },
          3: {
            kind: "hypertrophy",
            severity: 0.94,
            scaleMultiplier: 1.5,
            surfacePattern: "nodular",
            mechanism: {
              fa: "هیپرپلازی شدید ندولار (+۵۰٪) با انسداد کامل یا نزدیک به کامل خروجی مثانه.",
              en: "Severe nodular BPH (+50%) causing high-grade bladder outlet obstruction.",
            },
          },
        },
      },
      {
        fa: "مثانه (هیپرتروفی دتروسور و احتباس ادرار)",
        en: "Urinary Bladder (Detrusor Hypertrophy & Retention)",
        male: ["urinary_bladder"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          2: {
            kind: "hypertrophy",
            severity: 0.72,
            scaleMultiplier: 1.2,
            surfacePattern: "granular",
            mechanism: {
              fa: "هیپرتروفی عضله دتروسور، ترابکولاسیون جدار و اتساع مثانه (+۲۰٪).",
              en: "Detrusor hypertrophy, wall trabeculation, and urinary distension (+20%).",
            },
          },
          3: {
            kind: "dilation",
            severity: 0.9,
            scaleMultiplier: 1.34,
            surfacePattern: "edematous",
            mechanism: {
              fa: "اتساع مزمن شدید مثانه (+۳۴٪) و احتباس ادراری با خطر دیورتیکول و عفونت.",
              en: "Chronic severe bladder distension (+34%) with overflow retention and UTI risk.",
            },
          },
        },
      },
      {
        fa: "حالب‌ها و کلیه‌ها (هیدرویورتر و هیدرونفروز دوطرفه)",
        en: "Ureters & Kidneys (Bilateral Hydronephrosis)",
        male: ["ureter_l", "ureter_r", "kidney_l", "kidney_r"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "effusion",
            severity: 0.8,
            scaleMultiplier: 1.18,
            surfacePattern: "edematous",
            mechanism: {
              fa: "پس‌زدگی فشار ادرار ← اتساع حالب‌ها (هیدرویورتر) و هیدرونفروز دوطرفه (+۱۸٪) با افت عملکرد کلیه.",
              en: "Retrograde urinary pressure → bilateral hydroureter and hydronephrosis (+18%, post-renal AKI).",
            },
          },
        },
      },
    ],
  },

  "ovarian-cysts-and-tumors": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: کیست عملکردی ساده تخمدان", en: "Stage 1: Simple Functional Ovarian Cyst" },
        summary: {
          fa: "تجمع مایع شفاف درون فولیکول یا جسم زرد با بزرگ‌شدگی خفیف و اغلب بدون علامت تخمدان.",
          en: "Thin-walled fluid-filled follicular/corpus luteum cyst causing mild ovarian enlargement.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: کیست/توده بزرگ با کشیدگی رباط آویزان", en: "Stage 2: Enlarging Adnexal Mass & Ligamentous Tension" },
        summary: {
          fa: "رشد توده کیستیک یا نئوپلاستیک همراه با درد مبهم لگنی و فشار بر مثانه.",
          en: "Expanding ovarian cyst/tumor stretches the suspensory ligament causing pelvic pressure.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: پیچ‌خوردگی تخمدان (تورشن) یا پارگی خونریزی‌دهنده", en: "Stage 3: Ovarian Torsion / Hemorrhagic Rupture" },
        summary: {
          fa: "چرخش پایه عروقی رباط آویزان ← ایسکمی حاد تخمدان یا پارگی کیست با درد شدید و ناگهانی لگن.",
          en: "Twisting of the infundibulopelvic vascular pedicle causes acute hemorrhagic ischemia — surgical emergency.",
        },
      },
    ],
    organEffects: [
      {
        fa: "تخمدان چپ و راست",
        en: "Left & Right Ovary",
        male: [],
        female: ["ovary_l", "ovary_r"],
        role: "primary",
        byStage: {
          1: {
            kind: "effusion",
            severity: 0.52,
            scaleMultiplier: 1.2,
            surfacePattern: "edematous",
            mechanism: {
              fa: "کیست فولیکولی ساده با بزرگ‌شدگی خفیف تخمدان (+۲۰٪).",
              en: "Simple fluid-filled functional ovarian cyst (+20%).",
            },
          },
          2: {
            kind: "hypertrophy",
            severity: 0.78,
            scaleMultiplier: 1.42,
            surfacePattern: "nodular",
            mechanism: {
              fa: "توده کیستیک/نئوپلاستیک بزرگ تخمدان (+۴۲٪) با احساس پری لگن.",
              en: "Large complex ovarian cyst/mass (+42%) causing pelvic fullness.",
            },
          },
          3: {
            kind: "hemorrhage",
            severity: 0.94,
            scaleMultiplier: 1.52,
            surfacePattern: "edematous",
            mechanism: {
              fa: "پیچ‌خوردگی (تورشن) و احتقان خونریزی‌دهنده حاد تخمدان (+۵۲٪).",
              en: "Acute ovarian torsion with hemorrhagic infarction (+52%).",
            },
          },
        },
      },
      {
        fa: "رباط آویزان تخمدان (پایه عروقی)",
        en: "Suspensory Ligament of Ovary (Vascular Pedicle)",
        male: [],
        female: ["suspensory_ligament_of_ovary_l", "suspensory_ligament_of_ovary_r"],
        role: "secondary_hemodynamic",
        byStage: {
          2: {
            kind: "congestion",
            severity: 0.58,
            scaleMultiplier: 1.1,
            mechanism: {
              fa: "کشیدگی مکانیکی و احتقان وریدی رباط آویزان تخمدان.",
              en: "Mechanical stretch and venous congestion of the ovarian vascular pedicle.",
            },
          },
          3: {
            kind: "stenosis",
            severity: 0.92,
            scaleMultiplier: 0.88,
            mechanism: {
              fa: "پیچ‌خوردگی پایه عروقی ← انسداد تخلیه وریدی و سپس شریان تخمدانی.",
              en: "Pedicle torsion obstructing venous outflow followed by arterial inflow.",
            },
          },
        },
      },
    ],
  },

  "uterine-fibroids": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: لیومیوم‌های کوچک داخل‌عضلانی", en: "Stage 1: Small Intramural Leiomyomas" },
        summary: {
          fa: "ندول‌های خوش‌خیم عضله صاف در تنه رحم با افزایش خفیف خونریزی قاعدگی.",
          en: "Small benign smooth-muscle nodules within the myometrium causing mild menorrhagia.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: فیبروم‌های متعدد و بزرگ‌شدگی ندولار رحم", en: "Stage 2: Multiple Enlarging Nodular Fibroids" },
        summary: {
          fa: "تغییر شکل ندولار تنه و فوندوس رحم، خونریزی شدید قاعدگی (آنمی) و درد لگن.",
          en: "Multiple nodular leiomyomas distort the uterine body/fundus, causing heavy bleeding and anemia.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: رحم فیبروماتوز غول‌پیکر با اثر فشاری بر سرویکس و مثانه", en: "Stage 3: Giant Fibroid Uterus with Pelvic Mass Effect" },
        summary: {
          fa: "بزرگ‌شدگی شدید رحم (+۴۵٪) با فشار بر سرویکس، مثانه (تکرر ادرار) و حالب‌ها.",
          en: "Markedly enlarged nodular uterus (+45%) compressing the cervix, bladder trigone, and ureters.",
        },
      },
    ],
    organEffects: [
      {
        fa: "تنه و فوندوس رحم (لیومیوم‌های ندولار)",
        en: "Body & Fundus of Uterus (Nodular Leiomyomas)",
        male: [],
        female: ["body_of_uterus", "fundus_of_uterus"],
        role: "primary",
        byStage: {
          1: {
            kind: "hypertrophy",
            severity: 0.52,
            scaleMultiplier: 1.14,
            surfacePattern: "nodular",
            mechanism: {
              fa: "ندول‌های خوش‌خیم فیبروم در میومتر رحم (+۱۴٪).",
              en: "Early well-circumscribed myometrial fibroid nodules (+14%).",
            },
          },
          2: {
            kind: "hypertrophy",
            severity: 0.78,
            scaleMultiplier: 1.3,
            surfacePattern: "nodular",
            mechanism: {
              fa: "توده‌های متعدد ندولار (+۳۰٪) با تغییر شکل حفره آندومتر و منوراژی.",
              en: "Multiple enlarging nodular fibroids (+30%) distorting endometrium and causing menorrhagia.",
            },
          },
          3: {
            kind: "hypertrophy",
            severity: 0.92,
            scaleMultiplier: 1.45,
            surfacePattern: "nodular",
            mechanism: {
              fa: "رحم فیبروماتوز بسیار بزرگ و ندولار (+۴۵٪) با اثر فشاری وسیع لگنی.",
              en: "Giant nodular fibroid uterus (+45%) exerting prominent pelvic mass effect.",
            },
          },
        },
      },
      {
        fa: "دهانه رحم و مثلث مثانه (اثر فشاری)",
        en: "Cervix & Bladder Trigone (Mass Compression)",
        male: [],
        female: ["cervix_of_uterus", "trigone_of_bladder"],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "stenosis",
            severity: 0.7,
            scaleMultiplier: 0.92,
            mechanism: {
              fa: "فشار فیبروم‌های بزرگ بر سرویکس و مثانه ← تکرر ادرار و احساس فشار لگنی.",
              en: "Extrinsic compression of cervix and bladder trigone causing urinary frequency.",
            },
          },
        },
      },
    ],
  },

  "ectopic-pregnancy": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: لانه‌گزینی نابجا در آمپول لوله فالوپ (بدون پارگی)", en: "Stage 1: Unruptured Ampullary Tubal Implantation" },
        summary: {
          fa: "لانه‌گزینی بلاستوسیست در آمپول لوله رحمی با درد یک‌طرفه خفیف و لکه‌بینی.",
          en: "Blastocyst implants within the fallopian tube ampulla causing unilateral pelvic ache.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: اتساع پیش‌رونده لوله فالوپ و نازک‌شدن جدار", en: "Stage 2: Expanding Tubal Gestation & Wall Thinning" },
        summary: {
          fa: "رشد تروفوبلاست در دیواره نازک لوله رحمی باعث تورم شدید آمپول/ایستموس و خطر فوری پارگی می‌شود.",
          en: "Trophoblastic invasion distends and thins the tubal wall toward imminent rupture.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: پارگی لوله رحمی و خونریزی حاد داخل صفاقی", en: "Stage 3: Tubal Rupture & Acute Hemoperitoneum" },
        summary: {
          fa: "گسیختگی دیواره لوله فالوپ همراه با خونریزی شدید شکمی، شوک هیپوولمیک و اورژانس جراحی.",
          en: "Fallopian tube rupture causing massive intraperitoneal hemorrhage and hypovolemic shock.",
        },
      },
    ],
    organEffects: [
      {
        fa: "آمپول و ایستموس لوله فالوپ",
        en: "Ampulla & Isthmus of Uterine Tube",
        male: [],
        female: ["ampulla_of_uterine_tube_l", "ampulla_of_uterine_tube_r", "isthmus_of_uterine_tube_l", "isthmus_of_uterine_tube_r"],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.6,
            scaleMultiplier: 1.18,
            surfacePattern: "edematous",
            mechanism: {
              fa: "لانه‌گزینی نابجا و تورم اولیه آمپول لوله فالوپ (+۱۸٪).",
              en: "Ectopic ampullary implantation with early tubal swelling (+18%).",
            },
          },
          2: {
            kind: "dilation",
            severity: 0.84,
            scaleMultiplier: 1.38,
            surfacePattern: "edematous",
            mechanism: {
              fa: "اتساع شدید لوله رحمی (+۳۸٪) و تهاجم تروفوبلاست به عروق دیواره.",
              en: "Marked tubal distension (+38%) with trophoblastic vascular erosion.",
            },
          },
          3: {
            kind: "hemorrhage",
            severity: 0.98,
            scaleMultiplier: 1.5,
            mechanism: {
              fa: "پارگی حاد لوله فالوپ (+۵۰٪) و خونریزی تهدیدکننده حیات داخل صفاقی.",
              en: "Acute tubal rupture (+50%) with life-threatening hemoperitoneum.",
            },
          },
        },
      },
      {
        fa: "تنه رحم (واکنش دسیدوآل و خونریزی واژینال)",
        en: "Uterine Body (Decidual Reaction)",
        male: [],
        female: ["body_of_uterus"],
        role: "secondary_hemodynamic",
        byStage: {
          2: {
            kind: "congestion",
            severity: 0.48,
            scaleMultiplier: 1.06,
            mechanism: {
              fa: "پرخونی و ضخیم‌شدن دسیدوآل آندومتر رحم بدون ساک حاملگی داخل‌رحمی.",
              en: "Hormonal decidual congestion of empty uterine cavity with pseudogestational spotting.",
            },
          },
          3: {
            kind: "hemorrhage",
            severity: 0.64,
            scaleMultiplier: 1.08,
            mechanism: {
              fa: "ریزش دسیدوآ و خونریزی واژینال هم‌زمان با خونریزی داخلی لوله.",
              en: "Decidual shedding alongside acute intraperitoneal tubal hemorrhage.",
            },
          },
        },
      },
    ],
  },
};
