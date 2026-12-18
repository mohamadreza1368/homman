import type { DiseaseOrganEffect, DiseaseStageSpec } from "../catalog";

export interface StagedPathologyProfile {
  stages: DiseaseStageSpec[];
  organEffects: DiseaseOrganEffect[];
}

/**
 * Staged multi-organ 3D pathophysiology profiles for Cardiovascular (9) & Respiratory (6) diseases.
 * Grounded in Robbins & Cotran (10th ed., Ch. 11, 12, 15), Braunwald's Heart Disease (12th ed.),
 * Harrison's Principles of Internal Medicine (21st ed.), and Schwartz's Surgery.
 */
export const CARDIO_RESPIRATORY_PROFILES: Record<string, StagedPathologyProfile> = {
  "myocardial-infarction": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: انسداد حاد کرونر و ایسکمی زیراندوکارد", en: "Stage 1: Acute Coronary Occlusion & Subendocardial Ischemia" },
        summary: {
          fa: "پارگی پلاک و ترومبوز حاد شریان‌های کرونر باعث کاهش ناگهانی خون‌رسانی میوکارد بطن چپ می‌شود.",
          en: "Plaque rupture and acute coronary thrombosis abruptly cut off myocardial perfusion to the left ventricle.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: انفارکتوس ترانس‌مورال بطن چپ", en: "Stage 2: Transmural LV Infarction & Papillary Dysfunction" },
        summary: {
          fa: "نکروز تمام‌ضخامت دیواره بطن چپ و عضله پاپیلاری باعث افت شدید قدرت پمپاژ و پس‌زدگی میترال می‌شود.",
          en: "Transmural necrosis of the left ventricle and papillary muscle impairs contractility and causes mitral regurgitation.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: نارسایی حاد و شوک کاردیوژنیک", en: "Stage 3: Acute Pump Failure & Cardiogenic Shock" },
        summary: {
          fa: "پس‌زدگی فشار به دهلیز چپ و ریه‌ها (ادم حاد ریه) همراه با افت شدید پرفیوژن کلیه‌ها رخ می‌دهد.",
          en: "Retrograde pressure drives acute pulmonary edema while systemic hypoperfusion triggers ischemic renal injury.",
        },
      },
    ],
    organEffects: [
      {
        fa: "شریان‌های کرونر (منشأ انسداد)",
        en: "Coronary Arteries (Occlusion Site)",
        male: ["left_coronary_artery", "circumflex_artery_of_heart", "right_coronary_artery"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "stenosis",
            severity: 0.85,
            scaleMultiplier: 0.92,
            mechanism: {
              fa: "پارگی پلاک آتروم و ترومبوز حاد لومن شریان کرونر.",
              en: "Atheromatous plaque rupture with acute occlusive coronary thrombus.",
            },
          },
          2: {
            kind: "stenosis",
            severity: 0.96,
            scaleMultiplier: 0.88,
            mechanism: {
              fa: "انسداد کامل جریان کرونری و فقدان پرفیوژن دیستال.",
              en: "Complete luminal occlusion with absent distal coronary flow.",
            },
          },
          3: {
            kind: "stenosis",
            severity: 0.98,
            scaleMultiplier: 0.88,
            mechanism: {
              fa: "انسداد پایدار کرونری همراه با افت فشار پرفیوژن کرونری در شوک.",
              en: "Persistent coronary occlusion compounded by shock-induced hypoperfusion.",
            },
          },
        },
      },
      {
        fa: "بطن چپ و عضله پاپیلاری",
        en: "Left Ventricle & Papillary Muscle",
        male: ["left_ventricle", "inferior_papillary_muscle_of_left_ventricle"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "ischemia",
            severity: 0.62,
            scaleMultiplier: 1.0,
            mechanism: {
              fa: "ایسکمی حاد میوکارد و اختلال انقباض موضعی دیواره.",
              en: "Acute myocardial ischemia causing regional wall-motion hypokinesis.",
            },
          },
          2: {
            kind: "ischemia",
            severity: 0.9,
            scaleMultiplier: 1.06,
            mechanism: {
              fa: "نکروز انعقادی ترانس‌مورال و اختلال عضله پاپیلاری بطن چپ.",
              en: "Transmural coagulative necrosis with papillary muscle dysfunction.",
            },
          },
          3: {
            kind: "ischemia",
            severity: 0.98,
            scaleMultiplier: 1.14,
            mechanism: {
              fa: "اتساع حاد بطن چپ و افت شدید کسر جهشی (شوک کاردیوژنیک).",
              en: "Acute LV dilation and severe pump failure (cardiogenic shock).",
            },
          },
        },
      },
      {
        fa: "دهلیز چپ و لوب‌های تحتانی ریه (ادم حاد ریه)",
        en: "Left Atrium & Lower Lungs (Acute Pulmonary Edema)",
        male: ["left_atrium", "inferior_lobe_of_right_lung", "inferior_lobe_of_left_lung"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "effusion",
            severity: 0.82,
            scaleMultiplier: 1.12,
            surfacePattern: "edematous",
            mechanism: {
              fa: "افزایش ناگهانی فشار پرشدگی بطن چپ ← احتقان دهلیز چپ و ادم حاد آلوئولی ریه.",
              en: "Abrupt rise in LV filling pressure → LA distension and acute alveolar pulmonary edema.",
            },
          },
        },
      },
      {
        fa: "کلیه‌ها (افت پرفیوژن پیش‌کلیوی)",
        en: "Kidneys (Cardiogenic Hypoperfusion)",
        male: ["kidney_l", "kidney_r"],
        female: [],
        role: "systemic",
        byStage: {
          3: {
            kind: "ischemia",
            severity: 0.68,
            scaleMultiplier: 0.96,
            mechanism: {
              fa: "کاهش برون‌ده قلبی ← افت پرفیوژن قشر کلیه و نکروز حاد توبولی.",
              en: "Falling cardiac output → renal cortical hypoperfusion and prerenal/ATN injury.",
            },
          },
        },
      },
    ],
  },

  "coronary-atherosclerosis": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: رگه‌های چربی و پلاک اولیه", en: "Stage 1: Fatty Streaks & Early Intimal Plaque" },
        summary: {
          fa: "رسوب کلسترول LDL و ماکروفاژها در لایه انتیمای شریان‌های کرونر بدون تنگی شدید لومن.",
          en: "Subintimal lipid and foam-cell deposition in coronary walls with mild non-obstructive narrowing.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: پلاک فیبروآتروماتوز و آنژین پایدار", en: "Stage 2: Flow-Limiting Fibroatheroma (Stable Angina)" },
        summary: {
          fa: "تنگی بیش از ۷۰٪ شریان‌های کرونر سبب ایسکمی فعالیتی در میوکارد بطن چپ می‌شود.",
          en: "≥70% luminal stenosis causes exertional demand-induced myocardial ischemia.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: آترواسکلروز کلسیفیه پیشرفته و ایسکمی مزمن", en: "Stage 3: Severe Calcified CAD & Chronic Ischemic Remodeling" },
        summary: {
          fa: "پلاک‌های کلسیفیه چندرگی همراه با درگیری آئورت صعودی و فیبروز ایسکمیک مزمن بطن چپ.",
          en: "Multivessel calcified plaques with aortic stiffness and chronic ischemic LV remodeling.",
        },
      },
    ],
    organEffects: [
      {
        fa: "شریان‌های کرونر چپ و راست",
        en: "Left & Right Coronary Arteries",
        male: ["left_coronary_artery", "right_coronary_artery", "circumflex_artery_of_heart"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "steatosis",
            severity: 0.42,
            scaleMultiplier: 1.0,
            mechanism: {
              fa: "تشکیل رگه‌های چربی در انتیمای کرونر.",
              en: "Early subintimal fatty streaks within coronary walls.",
            },
          },
          2: {
            kind: "stenosis",
            severity: 0.74,
            scaleMultiplier: 0.92,
            surfacePattern: "granular",
            mechanism: {
              fa: "پلاک فیبروآتروماتوز با تنگی ≥۷۰٪ لومن و محدودیت جریان در فعالیت.",
              en: "Fibroatheromatous plaque causing ≥70% flow-limiting stenosis.",
            },
          },
          3: {
            kind: "stenosis",
            severity: 0.92,
            scaleMultiplier: 0.86,
            surfacePattern: "calcified",
            mechanism: {
              fa: "تنگی شدید و کلسیفیه چندرگی با خطر بالای پارگی پلاک.",
              en: "Severe calcified multivessel stenosis with high plaque vulnerability.",
            },
          },
        },
      },
      {
        fa: "آئورت صعودی",
        en: "Ascending Aorta",
        male: ["ascending_aorta"],
        female: [],
        role: "primary",
        byStage: {
          2: {
            kind: "fibrosis",
            severity: 0.48,
            surfacePattern: "granular",
            mechanism: {
              fa: "سفتی جدار آئورت و پلاک‌های آتروماتوز ریشه آئورت.",
              en: "Aortic wall stiffening and atheromatous plaques along the ascending root.",
            },
          },
          3: {
            kind: "fibrosis",
            severity: 0.76,
            surfacePattern: "calcified",
            mechanism: {
              fa: "آترواسکلروز کلسیفیه پیشرفته جدار آئورت و افزایش پس‌بار قلب.",
              en: "Advanced calcific aortic atherosclerosis raising cardiac afterload.",
            },
          },
        },
      },
      {
        fa: "بطن چپ (ایسکمی مزمن میوکارد)",
        en: "Left Ventricle (Chronic Ischemia)",
        male: ["left_ventricle"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          2: {
            kind: "ischemia",
            severity: 0.45,
            mechanism: {
              fa: "ایسکمی زیراندوکارد حین افزایش نیاز اکسیژن میوکارد.",
              en: "Demand-induced subendocardial ischemia during exertion.",
            },
          },
          3: {
            kind: "ischemia",
            severity: 0.72,
            scaleMultiplier: 1.07,
            mechanism: {
              fa: "کاردیومیوپاتی ایسکمیک مزمن و بازآرایی جدار بطن چپ.",
              en: "Chronic ischemic cardiomyopathy with progressive LV remodeling.",
            },
          },
        },
      },
    ],
  },

  "aortic-aneurysm": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: اتساع خفیف آئورت (۳ تا ۴ سانتی‌متر)", en: "Stage 1: Mild Aortic Ectasia (3–4 cm)" },
        summary: {
          fa: "تضعیف لایه مدیا و اتساع اولیه جدار آئورت شکمی یا قفسه سینه، معمولاً بدون علامت.",
          en: "Medial elastin degradation causing early asymptomatic aortic wall dilation.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: آنوریسم پیش‌رونده (>۵ سانتی‌متر) با ترومبوز جداری", en: "Stage 2: Expanding Aneurysm (>5 cm) with Mural Thrombus" },
        summary: {
          fa: "افزایش چشمگیر قطر آئورت همراه با تنش جداری بالا و فشار بر ساختارهای مجاور.",
          en: "Progressive luminal expansion with high wall tension (Laplace law) and mural thrombus.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: پارگی حاد آنوریسم و خونریزی شدید", en: "Stage 3: Acute Rupture & Hemorrhagic Shock" },
        summary: {
          fa: "گسیختگی تمام‌ضخامت جدار آئورت همراه با خونریزی وسیع خلف‌صفاقی و ایسکمی حاد کلیوی.",
          en: "Full-thickness wall rupture with catastrophic internal hemorrhage and renal hypoperfusion.",
        },
      },
    ],
    organEffects: [
      {
        fa: "آئورت شکمی",
        en: "Abdominal Aorta",
        male: ["abdominal_aorta"],
        female: ["descending_aorta_lower"],
        role: "primary",
        byStage: {
          1: {
            kind: "dilation",
            severity: 0.5,
            scaleMultiplier: 1.15,
            mechanism: {
              fa: "تخریب الیاف الاستین لایه مدیا و اتساع اولیه آئورت (+۱۵٪).",
              en: "Medial elastin loss causing early abdominal aortic ectasia (+15%).",
            },
          },
          2: {
            kind: "dilation",
            severity: 0.8,
            scaleMultiplier: 1.32,
            surfacePattern: "granular",
            mechanism: {
              fa: "اتساع آنوریسمال قابل‌توجه (+۳۲٪) با ترومبوز جداری و تنش بالای دیواره.",
              en: "Significant aneurysmal dilation (+32%) with mural thrombus and high wall stress.",
            },
          },
          3: {
            kind: "hemorrhage",
            severity: 0.96,
            scaleMultiplier: 1.46,
            mechanism: {
              fa: "پارگی حاد جدار آئورت شکمی (+۴۶٪) و خونریزی وسیع داخلی.",
              en: "Catastrophic rupture of dilated abdominal aorta (+46%) with massive hemorrhage.",
            },
          },
        },
      },
      {
        fa: "آئورت قفسه سینه و قوس",
        en: "Thoracic Aorta & Arch",
        male: ["thoracic_aorta", "aortic_arch", "ascending_aorta"],
        female: ["descending_aorta_upper"],
        role: "primary",
        byStage: {
          2: {
            kind: "dilation",
            severity: 0.68,
            scaleMultiplier: 1.22,
            mechanism: {
              fa: "اتساع آئورت توراسیک (+۲۲٪) با خطر فشار به مری و نای.",
              en: "Thoracic aortic dilation (+22%) exerting pressure on adjacent mediastinal structures.",
            },
          },
          3: {
            kind: "hemorrhage",
            severity: 0.9,
            scaleMultiplier: 1.34,
            mechanism: {
              fa: "ناپایداری جدار و خونریزی حاد توراسیک/مدیاستن.",
              en: "Wall failure and acute intrathoracic/mediastinal hemorrhage.",
            },
          },
        },
      },
      {
        fa: "کلیه‌ها (ایسکمی ناشی از شوک خونریزی)",
        en: "Kidneys (Hemorrhagic Hypoperfusion)",
        male: ["kidney_l", "kidney_r"],
        female: ["fibrous_capsule_of_kidney_l", "fibrous_capsule_of_kidney_r"],
        role: "systemic",
        byStage: {
          3: {
            kind: "ischemia",
            severity: 0.72,
            scaleMultiplier: 0.95,
            mechanism: {
              fa: "افت ناگهانی فشار خون در پارگی آئورت ← ایسکمی حاد قشر کلیه.",
              en: "Sudden hemorrhagic shock → acute bilateral renal cortical ischemia.",
            },
          },
        },
      },
    ],
  },

  "mitral-valve-stenosis": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: فیبروز خفیف دریچه میترال (MVA > 1.5 cm²)", en: "Stage 1: Mild Mitral Commissural Fusion" },
        summary: {
          fa: "ضخیم‌شدن لت‌های دریچه میترال و شروع افزایش فشار در دهلیز چپ.",
          en: "Rheumatic thickening and commissural fusion of mitral leaflets with mild LA pressure rise.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: تنگی متوسط + اتساع دهلیز چپ و احتقان ریوی", en: "Stage 2: Moderate MS + LA Enlargement & Pulmonary Congestion" },
        summary: {
          fa: "بزرگ‌شدن بارز دهلیز چپ، پس‌زدگی فشار به عروق ریه و تنگی نفس فعالیتی.",
          en: "Marked left atrial dilation transmits pressure backward into pulmonary veins causing dyspnea.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: تنگی شدید کلسیفیه + هیپرتانسیون ریوی و نارسایی بطن راست", en: "Stage 3: Severe Calcific MS + Pulmonary HTN & RV Hypertrophy" },
        summary: {
          fa: "دهلیز چپ بسیار متسع (فشار به مری)، ادم ریوی، اتساع شریان ریوی و هیپرتروفی بطن راست.",
          en: "Giant left atrium compressing the esophagus, pulmonary edema, pulmonary trunk dilation, and RVH.",
        },
      },
    ],
    organEffects: [
      {
        fa: "دریچه میترال (لت خلفی)",
        en: "Mitral Valve Leaflet",
        male: ["posterior_leaflet_of_left_atrioventricular_valve"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "fibrosis",
            severity: 0.55,
            surfacePattern: "granular",
            mechanism: {
              fa: "فیبروز و جوش‌خوردگی اولیه کمیشورهای دریچه میترال.",
              en: "Early fibrotic thickening and commissural fusion of mitral leaflets.",
            },
          },
          2: {
            kind: "stenosis",
            severity: 0.78,
            scaleMultiplier: 0.92,
            surfacePattern: "calcified",
            mechanism: {
              fa: "باریک‌شدن دهانه میترال (نمای دهان ماهی) و افزایش گرادیان دیاستولیک.",
              en: "Fish-mouth mitral orifice narrowing creating elevated diastolic pressure gradient.",
            },
          },
          3: {
            kind: "stenosis",
            severity: 0.95,
            scaleMultiplier: 0.85,
            surfacePattern: "calcified",
            mechanism: {
              fa: "تنگی شدید کلسیفیه (<۱.۰ cm²) با انسداد جدی پرشدگی بطن چپ.",
              en: "Severe calcific stenosis (<1.0 cm²) critically obstructing LV inflow.",
            },
          },
        },
      },
      {
        fa: "دهلیز چپ (اتساع پیش‌رونده)",
        en: "Left Atrium (Progressive Dilation)",
        male: ["left_atrium"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          1: {
            kind: "dilation",
            severity: 0.42,
            scaleMultiplier: 1.08,
            mechanism: {
              fa: "اتساع اولیه دهلیز چپ (+۸٪) در برابر مقاومت دریچه.",
              en: "Early left atrial dilation (+8%) against stenotic outflow.",
            },
          },
          2: {
            kind: "dilation",
            severity: 0.74,
            scaleMultiplier: 1.2,
            mechanism: {
              fa: "اتساع واضح دهلیز چپ (+۲۰٪) با خطر فیبریلاسیون دهلیزی و لخته گوشک.",
              en: "Marked LA enlargement (+20%) predisposing to AF and mural thrombus.",
            },
          },
          3: {
            kind: "dilation",
            severity: 0.92,
            scaleMultiplier: 1.3,
            mechanism: {
              fa: "دهلیز چپ بسیار بزرگ (+۳۰٪) با اثر فشاری بر مری (دیسفاژی) و عصب راجعه حنجره.",
              en: "Giant left atrium (+30%) compressing the posterior esophagus and recurrent laryngeal nerve.",
            },
          },
        },
      },
      {
        fa: "لوب‌های تحتانی ریه (احتقان و ادم ریوی)",
        en: "Lower Lung Lobes (Pulmonary Venous Congestion)",
        male: ["inferior_lobe_of_right_lung", "inferior_lobe_of_left_lung"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          2: {
            kind: "congestion",
            severity: 0.56,
            scaleMultiplier: 1.05,
            surfacePattern: "edematous",
            mechanism: {
              fa: "افزایش فشار وریدهای ریوی ← احتقان مویرگی و ادم بینابینی ریه.",
              en: "Elevated pulmonary venous pressure → capillary engorgement and interstitial edema.",
            },
          },
          3: {
            kind: "effusion",
            severity: 0.82,
            scaleMultiplier: 1.1,
            surfacePattern: "edematous",
            mechanism: {
              fa: "احتقان مزمن شدید و ادم آلوئولی ریه (سلول‌های نارسایی قلب).",
              en: "Severe chronic pulmonary congestion and alveolar edema.",
            },
          },
        },
      },
      {
        fa: "تنه شریان ریوی و بطن راست (هیپرتانسیون ریوی)",
        en: "Pulmonary Trunk & Right Ventricle (Pulmonary HTN)",
        male: ["pulmonary_trunk", "right_ventricle"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "hypertrophy",
            severity: 0.78,
            scaleMultiplier: 1.16,
            mechanism: {
              fa: "هیپرتانسیون ثانویه ریوی ← اتساع شریان ریوی و هیپرتروفی جبرانی بطن راست (+۱۶٪).",
              en: "Secondary pulmonary hypertension → pulmonary artery dilation and RV hypertrophy (+16%).",
            },
          },
        },
      },
    ],
  },

  "atrial-fibrillation": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: AF حمله‌ای (Paroxysmal)", en: "Stage 1: Paroxysmal Atrial Fibrillation" },
        summary: {
          fa: "کانون‌های الکتریکی نابجا در دهلیزها باعث تپش نامنظم گذرا بدون تغییر ساختاری شدید می‌شوند.",
          en: "Ectopic atrial triggers initiate self-terminating chaotic atrial depolarization.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: AF پایدار + بازآرایی و اتساع دهلیزها", en: "Stage 2: Persistent AF + Biatrial Remodeling" },
        summary: {
          fa: "از دست رفتن انقباض مؤثر دهلیزی (Atrial Kick)، اتساع دهلیزها و رکود خون در گوشک دهلیز چپ.",
          en: "Loss of atrial kick with progressive biatrial dilation and blood stasis in the LA appendage.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: AF مزمن + خطر آمبولی مغزی و کاردیومیوپاتی تاکی‌کاردی", en: "Stage 3: Permanent AF + Cardioembolic Stroke Risk & LV Strain" },
        summary: {
          fa: "فیبروز و اتساع شدید دهلیزها، فشار بر بطن چپ و خطر بالای آمبولی به شریان مغزی میانی (MCA).",
          en: "Advanced atrial fibrosis/dilation, tachycardia-mediated LV strain, and high MCA cardioembolic risk.",
        },
      },
    ],
    organEffects: [
      {
        fa: "دهلیز چپ و راست",
        en: "Left & Right Atria",
        male: ["left_atrium", "right_atrium"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "ischemia",
            severity: 0.52,
            scaleMultiplier: 1.03,
            mechanism: {
              fa: "فعال‌سازی الکتریکی آشفته و نامنظم دهلیزها (۴۰۰ تا ۶۰۰ موج در دقیقه).",
              en: "Chaotic atrial micro-reentry waves causing loss of coordinated atrial systole.",
            },
          },
          2: {
            kind: "dilation",
            severity: 0.74,
            scaleMultiplier: 1.14,
            mechanism: {
              fa: "اتساع دهلیزها (+۱۴٪) و رکود خون در گوشک دهلیز چپ.",
              en: "Biatrial dilation (+14%) with blood stasis inside the left atrial appendage.",
            },
          },
          3: {
            kind: "dilation",
            severity: 0.9,
            scaleMultiplier: 1.24,
            surfacePattern: "granular",
            mechanism: {
              fa: "بازآرایی فیبروتیک و اتساع مزمن دهلیزها (+۲۴٪) با تشکیل ترومبوز دیواره.",
              en: "Chronic fibrotic atrial remodeling (+24%) with high mural thrombus burden.",
            },
          },
        },
      },
      {
        fa: "بطن چپ (پاسخ بطنی سریع)",
        en: "Left Ventricle (Tachycardia Strain)",
        male: ["left_ventricle"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "hypertrophy",
            severity: 0.64,
            scaleMultiplier: 1.09,
            mechanism: {
              fa: "ضربان بطنی نامنظم و سریع مزمن ← افت کسر جهشی و اتساع بطن چپ (+۹٪).",
              en: "Chronic rapid ventricular response → tachycardia-induced LV dilation (+9%).",
            },
          },
        },
      },
      {
        fa: "شریان مغزی میانی چپ (هدف آمبولی کاردیوژنیک)",
        en: "Left Middle Cerebral Artery (Embolic Target)",
        male: ["middle_cerebral_artery_m1_segment_l"],
        female: [],
        role: "systemic",
        byStage: {
          3: {
            kind: "stenosis",
            severity: 0.78,
            mechanism: {
              fa: "رهاشدن لخته از گوشک دهلیز چپ ← خطر انسداد آمبولیک شریان مغزی میانی و سکته مغزی.",
              en: "LAA thromboembolism → acute embolic occlusion risk in the middle cerebral artery.",
            },
          },
        },
      },
    ],
  },

  "heart-failure": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: اختلال جبران‌شده بطن چپ (NYHA I-II)", en: "Stage 1: Compensated LV Remodeling (NYHA I–II)" },
        summary: {
          fa: "هیپرتروفی و اتساع اولیه بطن چپ برای حفظ برون‌ده قلبی بدون احتقان شدید ریوی.",
          en: "Early eccentric LV hypertrophy/dilation maintaining resting cardiac output.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: نارسایی قلب چپ + احتقان و ادم ریه (NYHA III)", en: "Stage 2: Left-Sided Failure + Pulmonary Edema (NYHA III)" },
        summary: {
          fa: "اتساع بطن و دهلیز چپ، پس‌زدگی خون به عروق ریه و ایجاد ادم ریوی و ارتوپنه.",
          en: "LV and LA dilation drive retrograde pulmonary venous hypertension and alveolar edema.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: نارسایی دوطرفه + کبد احتقانی (Nutmeg Liver) و اتساع IVC", en: "Stage 3: Biventricular CHF + Congestive Hepatomegaly & IVC Engorgement" },
        summary: {
          fa: "درگیری بطن راست، اتساع ورید اجوف تحتانی و بزرگی احتقانی کبد همراه با افت پرفیوژن کلیه (سندرم کاردیورنال).",
          en: "RV failure causes IVC engorgement, congestive nutmeg hepatomegaly, and cardiorenal hypoperfusion.",
        },
      },
    ],
    organEffects: [
      {
        fa: "بطن چپ (پمپ اصلی)",
        en: "Left Ventricle (Primary Pump)",
        male: ["left_ventricle"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "hypertrophy",
            severity: 0.56,
            scaleMultiplier: 1.09,
            mechanism: {
              fa: "هیپرتروفی و اتساع جبرانی بطن چپ (+۹٪) در پاسخ به افزایش بار حجمی/فشاری.",
              en: "Compensatory LV hypertrophy/dilation (+9%) to preserve stroke volume.",
            },
          },
          2: {
            kind: "hypertrophy",
            severity: 0.8,
            scaleMultiplier: 1.18,
            mechanism: {
              fa: "اتساع واضح بطن چپ (+۱۸٪) و افت کسر جهشی (HFrEF).",
              en: "Marked LV dilation (+18%) with declining ejection fraction.",
            },
          },
          3: {
            kind: "hypertrophy",
            severity: 0.94,
            scaleMultiplier: 1.26,
            mechanism: {
              fa: "کاردیومگالی شدید بطن چپ (+۲۶٪) و نارسایی پیشرفته پمپاژ.",
              en: "Severe LV cardiomegaly (+26%) with refractory systolic pump failure.",
            },
          },
        },
      },
      {
        fa: "دهلیز چپ و لوب‌های تحتانی ریه",
        en: "Left Atrium & Lower Lung Lobes",
        male: ["left_atrium", "inferior_lobe_of_right_lung", "inferior_lobe_of_left_lung"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          2: {
            kind: "effusion",
            severity: 0.72,
            scaleMultiplier: 1.12,
            surfacePattern: "edematous",
            mechanism: {
              fa: "افزایش فشار دهلیز چپ ← ادم بینابینی و آلوئولی قاعده ریه‌ها (+۱۲٪).",
              en: "Elevated LA pressure → basilar pulmonary venous congestion and alveolar edema (+12%).",
            },
          },
          3: {
            kind: "effusion",
            severity: 0.9,
            scaleMultiplier: 1.18,
            surfacePattern: "edematous",
            mechanism: {
              fa: "ادم شدید ریوی دوطرفه و اتساع دهلیز چپ (+۱۸٪).",
              en: "Severe bilateral pulmonary edema and marked LA distension (+18%).",
            },
          },
        },
      },
      {
        fa: "بطن راست و ورید اجوف تحتانی (IVC)",
        en: "Right Ventricle & Inferior Vena Cava",
        male: ["right_ventricle", "inferior_vena_cava_abdominal_part"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "dilation",
            severity: 0.84,
            scaleMultiplier: 1.22,
            mechanism: {
              fa: "نارسایی ثانویه بطن راست و پس‌زدگی فشار وریدی مرکزی ← اتساع واضح IVC (+۲۲٪).",
              en: "Secondary RV failure and high central venous pressure → marked IVC dilation (+22%).",
            },
          },
        },
      },
      {
        fa: "کبد (کبد احتقانی جوز هندی)",
        en: "Liver (Congestive Nutmeg Liver)",
        male: ["liver"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "congestion",
            severity: 0.78,
            scaleMultiplier: 1.14,
            mechanism: {
              fa: "احتقان غیرفعال مزمن کبد در پی نارسایی سمت راست ← هپاتومگالی احتقانی (+۱۴٪).",
              en: "Chronic passive hepatic congestion from right heart failure → congestive hepatomegaly (+14%).",
            },
          },
        },
      },
      {
        fa: "کلیه‌ها (سندرم کاردیورنال)",
        en: "Kidneys (Cardiorenal Hypoperfusion)",
        male: ["kidney_l", "kidney_r"],
        female: [],
        role: "systemic",
        byStage: {
          3: {
            kind: "ischemia",
            severity: 0.68,
            scaleMultiplier: 0.96,
            mechanism: {
              fa: "افت برون‌ده قلبی + احتقان وریدی کلیه ← فعال‌سازی RAAS و افت GFR.",
              en: "Low cardiac output plus renal venous congestion → RAAS activation and falling GFR.",
            },
          },
        },
      },
    ],
  },

  "aortic-stenosis": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: اسکلروز و کلسیفیکاسیون خفیف آئورت", en: "Stage 1: Mild Calcific Aortic Sclerosis" },
        summary: {
          fa: "رسوب کلسیم روی لت‌های آئورت و افزایش اولیه مقاومت خروجی بطن چپ.",
          en: "Early calcific leaflet stiffening modestly increasing left ventricular outflow resistance.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: تنگی متوسط + هیپرتروفی متحدالمرکز بطن چپ", en: "Stage 2: Moderate AS + Concentric LV Hypertrophy" },
        summary: {
          fa: "ضخیم‌شدن جدار بطن چپ برای غلبه بر گرادیان فشار همراه با اتساع پس‌ازتنگ آئورت صعودی.",
          en: "Concentric LV wall hypertrophy overcomes outflow gradient alongside post-stenotic aortic dilation.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: تنگی بحرانی (<1 cm²) + نارسایی و ایسکمی زیراندوکارد", en: "Stage 3: Critical AS (<1.0 cm²) + Decompensation & Pulmonary Congestion" },
        summary: {
          fa: "سه‌گانه بالینی آنژین، سنکوپ و تنگی نفس همراه با اتساع دهلیز چپ و احتقان ریوی.",
          en: "Classic triad of angina, syncope, and dyspnea with LA overload and pulmonary venous congestion.",
        },
      },
    ],
    organEffects: [
      {
        fa: "آئورت صعودی (اتساع پس‌ازتنگ و کلسیفیکاسیون)",
        en: "Ascending Aorta (Stenosis & Post-Stenotic Dilation)",
        male: ["ascending_aorta"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "stenosis",
            severity: 0.5,
            surfacePattern: "granular",
            mechanism: {
              fa: "سفتی و کلسیفیکاسیون اولیه ریشه و دریچه آئورت.",
              en: "Early calcific stiffening of the aortic root and valve orifice.",
            },
          },
          2: {
            kind: "stenosis",
            severity: 0.78,
            scaleMultiplier: 1.1,
            surfacePattern: "calcified",
            mechanism: {
              fa: "جت پرسرعت خروجی ← اتساع پس‌ازتنگ آئورت صعودی (+۱۰٪) و کلسیفیکاسیون.",
              en: "High-velocity turbulent jet → post-stenotic ascending aortic dilation (+10%).",
            },
          },
          3: {
            kind: "stenosis",
            severity: 0.94,
            scaleMultiplier: 1.18,
            surfacePattern: "calcified",
            mechanism: {
              fa: "تنگی بحرانی کلسیفیه با اتساع شدید پس‌ازتنگ (+۱۸٪).",
              en: "Critical calcific stenosis with pronounced post-stenotic root dilation (+18%).",
            },
          },
        },
      },
      {
        fa: "بطن چپ (هیپرتروفی متحدالمرکز)",
        en: "Left Ventricle (Concentric Hypertrophy)",
        male: ["left_ventricle"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          1: {
            kind: "hypertrophy",
            severity: 0.45,
            scaleMultiplier: 1.06,
            mechanism: {
              fa: "افزایش پس‌بار ← شروع ضخیم‌شدن میوکارد بطن چپ (+۶٪).",
              en: "Increased afterload → early concentric LV wall thickening (+6%).",
            },
          },
          2: {
            kind: "hypertrophy",
            severity: 0.78,
            scaleMultiplier: 1.15,
            mechanism: {
              fa: "هیپرتروفی متحدالمرکز واضح بطن چپ (+۱۵٪) و اختلال شل‌شدن دیاستولیک.",
              en: "Marked concentric LVH (+15%) causing diastolic stiffness.",
            },
          },
          3: {
            kind: "hypertrophy",
            severity: 0.92,
            scaleMultiplier: 1.22,
            mechanism: {
              fa: "هیپرتروفی شدید (+۲۲٪) ← ایسکمی نسبی زیراندوکارد و شروع نارسایی قلبی.",
              en: "Severe LVH (+22%) outgrowing coronary supply → subendocardial ischemia & failure.",
            },
          },
        },
      },
      {
        fa: "دهلیز چپ و قاعده ریه‌ها",
        en: "Left Atrium & Lung Bases",
        male: ["left_atrium", "inferior_lobe_of_right_lung", "inferior_lobe_of_left_lung"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "congestion",
            severity: 0.74,
            scaleMultiplier: 1.1,
            surfacePattern: "edematous",
            mechanism: {
              fa: "افزایش شدید فشار انتهای دیاستول بطن چپ ← اتساع دهلیز چپ و احتقان ریوی.",
              en: "High LVEDP → retrograde left atrial overload and pulmonary venous congestion.",
            },
          },
        },
      },
    ],
  },

  "aortic-dissection": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: پارگی اولیه لایه انتیما (آئورت صعودی)", en: "Stage 1: Acute Intimal Tear (Ascending Aorta)" },
        summary: {
          fa: "نفوذ خون پرفشار به لایه مدیای آئورت صعودی و ایجاد لومن کاذب اولیه.",
          en: "High-pressure arterial blood enters the aortic media creating an acute intimal flap.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: گسترش دیسکسیون به آئورت توراسیک و شکمی", en: "Stage 2: False Lumen Propagation (Thoracic & Abdominal)" },
        summary: {
          fa: "شکافته‌شدن طولی دیواره آئورت قفسه سینه و شکم همراه با درد پاره‌کننده به پشت.",
          en: "Longitudinal false-lumen propagation down thoracic and abdominal segments.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: بدپرفیوژنی شاخه‌های کلیوی/کرونری و خطر پارگی", en: "Stage 3: End-Organ Malperfusion & Tamponade Risk" },
        summary: {
          fa: "فشار لومن کاذب بر دهانه شریان‌های کرونر و کلیوی سبب ایسکمی حاد قلب و کلیه‌ها می‌شود.",
          en: "False-lumen compression of branch ostia triggers acute myocardial and renal ischemia.",
        },
      },
    ],
    organEffects: [
      {
        fa: "آئورت صعودی (محل پارگی انتیما)",
        en: "Ascending Aorta (Intimal Entry Tear)",
        male: ["ascending_aorta"],
        female: ["descending_aorta_upper"],
        role: "primary",
        byStage: {
          1: {
            kind: "hemorrhage",
            severity: 0.88,
            scaleMultiplier: 1.12,
            mechanism: {
              fa: "پارگی حاد لایه انتیما و جداشدگی لایه مدیا در آئورت صعودی (+۱۲٪).",
              en: "Acute intimal tear with medial hematoma expanding the ascending root (+12%).",
            },
          },
          2: {
            kind: "hemorrhage",
            severity: 0.94,
            scaleMultiplier: 1.2,
            mechanism: {
              fa: "گسترش لومن کاذب پرفشار در آئورت صعودی (+۲۰٪).",
              en: "Pressurized false lumen expanding the ascending aorta (+20%).",
            },
          },
          3: {
            kind: "hemorrhage",
            severity: 0.98,
            scaleMultiplier: 1.26,
            mechanism: {
              fa: "خطر پارگی به فضای پریکارد (تامپوناد قلبی) و نارسایی حاد آئورت.",
              en: "Imminent retrograde rupture into pericardium (tamponade) and acute aortic regurgitation.",
            },
          },
        },
      },
      {
        fa: "آئورت قفسه سینه و شکمی",
        en: "Thoracic & Abdominal Aorta",
        male: ["thoracic_aorta", "abdominal_aorta"],
        female: ["descending_aorta_lower"],
        role: "primary",
        byStage: {
          2: {
            kind: "hemorrhage",
            severity: 0.85,
            scaleMultiplier: 1.16,
            mechanism: {
              fa: "پیشروی لومن کاذب در طول آئورت نزولی (+۱۶٪).",
              en: "Distal false-lumen dissection propagating down the descending aorta (+16%).",
            },
          },
          3: {
            kind: "hemorrhage",
            severity: 0.95,
            scaleMultiplier: 1.24,
            mechanism: {
              fa: "دیسکسیون گسترده آئورت شکمی (+۲۴٪) با انسداد پویای شاخه‌های احشایی.",
              en: "Extensive abdominal aortic dissection (+24%) compressing visceral branch ostia.",
            },
          },
        },
      },
      {
        fa: "کلیه‌ها و بطن چپ (سندرم بدپرفیوژنی)",
        en: "Kidneys & Left Ventricle (Malperfusion Syndrome)",
        male: ["kidney_l", "kidney_r", "left_ventricle"],
        female: ["fibrous_capsule_of_kidney_l", "fibrous_capsule_of_kidney_r"],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "ischemia",
            severity: 0.8,
            scaleMultiplier: 0.96,
            mechanism: {
              fa: "انسداد دهانه شریان‌های کلیوی/کرونری توسط فلپ دیسکسیون ← ایسکمی حاد اندام هدف.",
              en: "Dissection flap occluding renal/coronary ostia → acute end-organ ischemia.",
            },
          },
        },
      },
    ],
  },

  "splenomegaly-rupture": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: اسپلنومگالی خفیف احتقانی/واکنشی", en: "Stage 1: Mild Congestive/Reactive Splenomegaly" },
        summary: {
          fa: "پرخونی پولپ قرمز و افزایش حجم اولیه طحال زیر دنده‌های چپ.",
          en: "Red-pulp hyperemia and mild splenic enlargement beneath the left costal margin.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: اسپلنومگالی بارز با کشیدگی کپسول", en: "Stage 2: Marked Splenomegaly & Capsular Tension" },
        summary: {
          fa: "بزرگ‌شدن شدید طحال همراه با درد ربع فوقانی چپ، فشار بر معده و خطر هیپراسپلنیسم.",
          en: "Markedly enlarged tense spleen compressing the gastric fundus with early satiety.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: هماتوم زیرکپسولی و پارگی حاد طحال", en: "Stage 3: Subcapsular Hematoma & Splenic Rupture" },
        summary: {
          fa: "پارگی کپسول طحال و خونریزی شدید داخل صفاقی (هموپریتونئوم) با نشانه کهر (درد شانه چپ).",
          en: "Capsular rupture causing massive hemoperitoneum, Kehr sign, and hemorrhagic shock.",
        },
      },
    ],
    organEffects: [
      {
        fa: "طحال",
        en: "Spleen",
        male: ["spleen"],
        female: ["diaphragmatic_surface_of_spleen", "hilum_of_spleen"],
        role: "primary",
        byStage: {
          1: {
            kind: "congestion",
            severity: 0.52,
            scaleMultiplier: 1.18,
            mechanism: {
              fa: "احتقان و بزرگی اولیه طحال (+۱۸٪).",
              en: "Early congestive splenic enlargement (+18%).",
            },
          },
          2: {
            kind: "congestion",
            severity: 0.8,
            scaleMultiplier: 1.38,
            mechanism: {
              fa: "اسپلنومگالی بارز (+۳۸٪) با کشیدگی شدید کپسول و پرخونی عمیق.",
              en: "Marked splenomegaly (+38%) with tense thinned capsule.",
            },
          },
          3: {
            kind: "hemorrhage",
            severity: 0.96,
            scaleMultiplier: 1.48,
            mechanism: {
              fa: "پارگی کپسول طحال (+۴۸٪) و خونریزی حاد داخل صفاقی.",
              en: "Splenic capsular rupture (+48%) with brisk intraperitoneal hemorrhage.",
            },
          },
        },
      },
      {
        fa: "معده (اثر فشاری موضعی)",
        en: "Stomach (Local Mass Compression)",
        male: ["stomach"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          2: {
            kind: "congestion",
            severity: 0.38,
            scaleMultiplier: 0.95,
            mechanism: {
              fa: "فشار طحال بزرگ‌شده بر انحنای بزرگ معده ← سیری زودرس.",
              en: "External compression of gastric greater curvature by enlarged spleen → early satiety.",
            },
          },
          3: {
            kind: "congestion",
            severity: 0.56,
            scaleMultiplier: 0.92,
            mechanism: {
              fa: "فشار شدید هماتوم طحالی بر معده و دیافراگم چپ.",
              en: "Marked displacement of stomach by expanding perisplenic hematoma.",
            },
          },
        },
      },
    ],
  },

  // ==========================================
  // RESPIRATORY (6)
  // ==========================================
  pneumonia: {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: احتقان حاد آلوئولی (۲۴ ساعت اول)", en: "Stage 1: Alveolar Congestion (First 24h)" },
        summary: {
          fa: "پرخونی مویرگی و ادم پروتئینی درون آلوئول‌های لوب درگیر ریه.",
          en: "Vascular engorgement and proteinaceous intra-alveolar fluid accumulation.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: کبدی‌شدن قرمز و خاکستری (Consolidation)", en: "Stage 2: Red/Gray Hepatization (Lobar Consolidation)" },
        summary: {
          fa: "ارتشاح گسترده نوتروفیل‌ها و فیبرین که پارانشیم ریه را سفت و پرمایع می‌کند.",
          en: "Dense neutrophil and fibrin exudate solidifies affected lung lobes.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: درگیری چندلوبی + افیوژن پاراپنومونیک پلور", en: "Stage 3: Multilobar Consolidation + Parapneumonic Effusion" },
        summary: {
          fa: "گسترش التهاب به پرده جنب (درد پلورتیک و افیوژن) همراه با هیپوکسمی و تاکی‌کاردی.",
          en: "Pleural extension triggers parapneumonic effusion alongside severe hypoxemia.",
        },
      },
    ],
    organEffects: [
      {
        fa: "لوب‌های تحتانی و میانی ریه (کانون قوام‌یافتگی)",
        en: "Lower & Middle Lung Lobes (Consolidation Focus)",
        male: ["inferior_lobe_of_right_lung", "middle_lobe_of_right_lung", "inferior_lobe_of_left_lung"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.58,
            scaleMultiplier: 1.03,
            surfacePattern: "edematous",
            mechanism: {
              fa: "احتقان حاد عروق آلوئولی و شروع اگزودای التهابی.",
              en: "Acute vascular engorgement and early intra-alveolar exudate.",
            },
          },
          2: {
            kind: "inflammation",
            severity: 0.86,
            scaleMultiplier: 1.07,
            surfacePattern: "granular",
            mechanism: {
              fa: "قوام‌یافتگی لوبی (Consolidation) با اگزودای چرکی و فیبرینی (+۷٪).",
              en: "Dense lobar consolidation with fibrinopurulent exudate (+7%).",
            },
          },
          3: {
            kind: "inflammation",
            severity: 0.95,
            scaleMultiplier: 1.09,
            surfacePattern: "granular",
            mechanism: {
              fa: "پنومونی شدید چندلوبی با اختلال جدی تبادل گازها.",
              en: "Severe multilobar consolidation with critical shunt hypoxemia.",
            },
          },
        },
      },
      {
        fa: "لوب‌های فوقانی ریه",
        en: "Upper Lung Lobes",
        male: ["superior_lobe_of_right_lung", "superior_lobe_of_left_lung"],
        female: [],
        role: "primary",
        byStage: {
          3: {
            kind: "inflammation",
            severity: 0.72,
            scaleMultiplier: 1.04,
            mechanism: {
              fa: "گسترش عفونت به لوب‌های فوقانی در پنومونی شدید.",
              en: "Secondary spread of bacterial consolidation into upper lobes.",
            },
          },
        },
      },
      {
        fa: "پرده جنب (پلوریت و افیوژن پاراپنومونیک)",
        en: "Pleura (Parapneumonic Effusion)",
        male: ["pleura"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "effusion",
            severity: 0.76,
            scaleMultiplier: 1.04,
            surfacePattern: "edematous",
            mechanism: {
              fa: "التهاب جنب و تجمع مایع اگزوداتیو پاراپنومونیک (درد پلورتیک).",
              en: "Fibrinous pleuritis with reactive parapneumonic pleural fluid.",
            },
          },
        },
      },
    ],
  },

  "copd-emphysema": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: برونشیت مزمن و التهاب راه‌های هوایی (GOLD 1-2)", en: "Stage 1: Chronic Bronchitis & Small Airway Inflammation (GOLD 1–2)" },
        summary: {
          fa: "ضخیم‌شدن مخاط برونش‌ها، ترشح بیش‌ازحد موکوس و شروع حبس هوا.",
          en: "Bronchial mucosal thickening, mucus hypersecretion, and early expiratory air trapping.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: آمفیزم و پرهوایی لوب‌های ریه (GOLD 3)", en: "Stage 2: Emphysematous Hyperinflation (GOLD 3)" },
        summary: {
          fa: "تخریب دیواره‌های آلوئولی و بزرگ‌شدن پرهوای ریه‌ها (قفسه سینه بشکه‌ای).",
          en: "Alveolar septal destruction causing hyperinflated barrel-chest lung expansion.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: آمفیزم شدید + هیپرتانسیون ریوی و کورپولموناله (GOLD 4)", en: "Stage 3: End-Stage COPD + Pulmonary HTN & Cor Pulmonale (GOLD 4)" },
        summary: {
          fa: "انقباض عروق ریوی ناشی از هیپوکسی ← اتساع شریان ریوی و هیپرتروفی/نارسایی بطن راست.",
          en: "Hypoxic pulmonary vasoconstriction drives pulmonary artery dilation and RV hypertrophy (Cor Pulmonale).",
        },
      },
    ],
    organEffects: [
      {
        fa: "برونش‌های اصلی چپ و راست",
        en: "Left & Right Main Bronchi",
        male: ["left_main_bronchus", "right_main_bronchus"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.62,
            scaleMultiplier: 0.94,
            mechanism: {
              fa: "التهاب مزمن برونش‌ها و هیپرپلازی غدد موکوسی با باریک‌شدن لومن.",
              en: "Chronic bronchial inflammation and mucus gland hyperplasia narrowing airways.",
            },
          },
          2: {
            kind: "stenosis",
            severity: 0.78,
            scaleMultiplier: 0.88,
            mechanism: {
              fa: "انسداد پایدار راه‌های هوایی و کلاپس بازدمی برونشیول‌ها.",
              en: "Fixed airway obstruction with expiratory dynamic collapse.",
            },
          },
          3: {
            kind: "stenosis",
            severity: 0.9,
            scaleMultiplier: 0.84,
            mechanism: {
              fa: "فیبروز شدید جدار برونش و حبس هوای پیشرفته.",
              en: "Severe airway wall remodeling and profound air trapping.",
            },
          },
        },
      },
      {
        fa: "لوب‌های ریه (پرهوایی آمفیزمی)",
        en: "Lung Lobes (Emphysematous Hyperinflation)",
        male: ["superior_lobe_of_right_lung", "superior_lobe_of_left_lung", "inferior_lobe_of_right_lung", "inferior_lobe_of_left_lung"],
        female: [],
        role: "primary",
        byStage: {
          2: {
            kind: "fibrosis",
            severity: 0.7,
            scaleMultiplier: 1.1,
            surfacePattern: "granular",
            mechanism: {
              fa: "تخریب سپتاهای آلوئولی و پرهوایی ریه‌ها (+۱۰٪ حجم).",
              en: "Alveolar wall destruction causing emphysematous hyperinflation (+10%).",
            },
          },
          3: {
            kind: "fibrosis",
            severity: 0.9,
            scaleMultiplier: 1.17,
            surfacePattern: "nodular",
            mechanism: {
              fa: "آمفیزم بولوز شدید (+۱۷٪ پرهوایی) و افت شدید سطح تبادل گازها.",
              en: "Severe bullous emphysema (+17% hyperinflation) with severe gas-exchange loss.",
            },
          },
        },
      },
      {
        fa: "تنه شریان ریوی و بطن راست (کورپولموناله)",
        en: "Pulmonary Trunk & Right Ventricle (Cor Pulmonale)",
        male: ["pulmonary_trunk", "right_ventricle"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "hypertrophy",
            severity: 0.84,
            scaleMultiplier: 1.18,
            mechanism: {
              fa: "هیپوکسمی مزمن ← انقباض عروق ریوی ← اتساع شریان ریوی و هیپرتروفی بطن راست (+۱۸٪).",
              en: "Chronic hypoxic vasoconstriction → pulmonary hypertension and RV hypertrophy (+18%).",
            },
          },
        },
      },
    ],
  },

  asthma: {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: برونکواسپاسم خفیف متناوب", en: "Stage 1: Mild Intermittent Bronchospasm" },
        summary: {
          fa: "انقباض برگشت‌پذیر عضله صاف برونش‌ها و خس‌خس سینه خفیف.",
          en: "Reversible bronchial smooth-muscle constriction causing mild expiratory wheezing.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: التهاب پایدار و ادم مخاطی برونش‌ها", en: "Stage 2: Persistent Airway Edema & Mucus Plugging" },
        summary: {
          fa: "تنگ‌شدن واضح نای و برونش‌های اصلی با ادم زیرمخاطی و افزایش ترشحات چسبناک.",
          en: "Marked bronchial narrowing from submucosal eosinophilic edema and viscous mucus plugs.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: حمله شدید آسم (Status Asthmaticus) و پرهوایی حاد", en: "Stage 3: Status Asthmaticus & Acute Hyperinflation" },
        summary: {
          fa: "انسداد بحرانی راه‌های هوایی همراه با حبس حاد هوا در هر دو ریه (سینه خاموش).",
          en: "Critical bronchoconstriction with acute bilateral lung hyperinflation and silent chest.",
        },
      },
    ],
    organEffects: [
      {
        fa: "برونش‌های اصلی و نای",
        en: "Main Bronchi & Trachea",
        male: ["left_main_bronchus", "right_main_bronchus", "trachea"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "stenosis",
            severity: 0.5,
            scaleMultiplier: 0.94,
            mechanism: {
              fa: "برونکواسپاسم خفیف برگشت‌پذیر (-۶٪ قطر).",
              en: "Reversible mild smooth-muscle bronchoconstriction (-6% lumen).",
            },
          },
          2: {
            kind: "stenosis",
            severity: 0.76,
            scaleMultiplier: 0.86,
            surfacePattern: "edematous",
            mechanism: {
              fa: "ادم زیرمخاطی، هیپرتروفی عضله صاف و پلاگ موکوسی (-۱۴٪).",
              en: "Submucosal edema, smooth-muscle hypertrophy, and mucus plugging (-14%).",
            },
          },
          3: {
            kind: "stenosis",
            severity: 0.94,
            scaleMultiplier: 0.78,
            surfacePattern: "edematous",
            mechanism: {
              fa: "تنگی بحرانی راه‌های هوایی (-۲۲٪) در استاتوس آسماتیکوس.",
              en: "Critical airway constriction (-22%) in status asthmaticus.",
            },
          },
        },
      },
      {
        fa: "لوب‌های ریه (حبس حاد هوا)",
        en: "Lung Lobes (Acute Air Trapping)",
        male: ["superior_lobe_of_right_lung", "superior_lobe_of_left_lung"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "dilation",
            severity: 0.68,
            scaleMultiplier: 1.12,
            mechanism: {
              fa: "انسداد بازدمی شدید ← حبس حاد هوا و پرهوایی ریه‌ها (+۱۲٪).",
              en: "Severe expiratory obstruction → acute dynamic hyperinflation (+12%).",
            },
          },
        },
      },
    ],
  },

  "pleural-effusion": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: افیوژن خفیف زاویه کوستوفرنیک", en: "Stage 1: Small Costophrenic Effusion" },
        summary: {
          fa: "تجمع محدود مایع در فضای جنب با محوشدن زاویه کوستوفرنیک.",
          en: "Small pleural fluid collection blunting the costophrenic angle.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: افیوژن متوسط + آتلکتازی فشاری لوب‌های تحتانی", en: "Stage 2: Moderate Effusion + Compressive Atelectasis" },
        summary: {
          fa: "فشار مایع جنبی باعث جمع‌شدگی و کاهش حجم لوب‌های تحتانی ریه می‌شود.",
          en: "Expanding pleural fluid compresses and partially collapses the lower lung lobes.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: افیوژن وسیع + کلاپس شدید ریه و شیفت مدیاستن", en: "Stage 3: Massive Effusion + Lung Collapse & Tracheal Shift" },
        summary: {
          fa: "جمع‌شدگی شدید ریه درگیر و جابه‌جایی نای و مدیاستن به سمت مقابل.",
          en: "Massive pleural fluid causes marked pulmonary collapse and contralateral mediastinal shift.",
        },
      },
    ],
    organEffects: [
      {
        fa: "پرده جنب (فضای پلورال)",
        en: "Pleura (Pleural Space)",
        male: ["pleura"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "effusion",
            severity: 0.52,
            scaleMultiplier: 1.03,
            surfacePattern: "edematous",
            mechanism: {
              fa: "تجمع اولیه مایع ترانسودا یا اگزودا در فضای جنب.",
              en: "Early transudative or exudative fluid accumulation in pleural space.",
            },
          },
          2: {
            kind: "effusion",
            severity: 0.78,
            scaleMultiplier: 1.08,
            surfacePattern: "edematous",
            mechanism: {
              fa: "تجمع متوسط مایع پلورال (+۸٪) با کاهش صداهای تنفسی.",
              en: "Moderate pleural effusion (+8%) dulling breath sounds.",
            },
          },
          3: {
            kind: "effusion",
            severity: 0.94,
            scaleMultiplier: 1.14,
            surfacePattern: "edematous",
            mechanism: {
              fa: "افیوژن وسیع پلورال (+۱۴٪) نیازمند توراسنتز تخلیه‌ای فوری.",
              en: "Massive pleural effusion (+14%) requiring therapeutic thoracentesis.",
            },
          },
        },
      },
      {
        fa: "لوب‌های تحتانی ریه (آتلکتازی فشاری)",
        en: "Lower Lung Lobes (Compressive Atelectasis)",
        male: ["inferior_lobe_of_right_lung", "inferior_lobe_of_left_lung"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          2: {
            kind: "atrophy",
            severity: 0.62,
            scaleMultiplier: 0.86,
            mechanism: {
              fa: "آتلکتازی فشاری لوب‌های تحتانی (-۱۴٪) زیر فشار مایع جنب.",
              en: "Compressive basilar atelectasis (-14%) beneath pleural fluid.",
            },
          },
          3: {
            kind: "atrophy",
            severity: 0.88,
            scaleMultiplier: 0.72,
            mechanism: {
              fa: "کلاپس شدید پارانشیم ریه (-۲۸٪) و افت شدید اکسیژن خون.",
              en: "Severe compressive lung collapse (-28%) with shunt hypoxemia.",
            },
          },
        },
      },
      {
        fa: "نای (اثر فشاری مدیاستن)",
        en: "Trachea (Mediastinal Shift)",
        male: ["trachea"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "stenosis",
            severity: 0.62,
            mechanism: {
              fa: "انحراف نای و مدیاستن به سمت مقابل در اثر فشار مایع وسیع.",
              en: "Contralateral tracheal deviation driven by massive pleural pressure.",
            },
          },
        },
      },
    ],
  },

  "pulmonary-embolism": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: ترومبوز ورید عمقی (DVT) در اندام تحتانی", en: "Stage 1: Deep Vein Thrombosis (DVT)" },
        summary: {
          fa: "تشکیل لخته در وریدهای فمورال و ایلیاک مشترک (سه‌گانه ویرشو) پیش از آمبولیزاسیون.",
          en: "Venous thrombus forms in femoral/iliac veins (Virchow triad) prior to embolization.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: آمبولی حاد شریان ریوی (PE ساب‌ماسیو)", en: "Stage 2: Acute Pulmonary Artery Embolism" },
        summary: {
          fa: "مهاجرت لخته و انسداد تنه یا شاخه‌های شریان ریوی همراه با اختلال شدید تهویه/پرفیوژن.",
          en: "Embolus lodges in pulmonary arteries causing acute V/Q mismatch and hypoxemia.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: PE ماسیو + فشار حاد بطن راست و انفارکتوس ریه", en: "Stage 3: Massive PE + Acute RV Strain & Pulmonary Infarction" },
        summary: {
          fa: "افزایش ناگهانی مقاومت ریوی ← اتساع حاد بطن راست (شوک انسدادی) و انفارکتوس خونریزی‌دهنده لوب تحتانی.",
          en: "Abrupt pulmonary resistance spike causes acute RV dilation (obstructive shock) and hemorrhagic lung infarction.",
        },
      },
    ],
    organEffects: [
      {
        fa: "تنه و شاخه‌های شریان ریوی",
        en: "Pulmonary Trunk & Pulmonary Arteries",
        male: ["pulmonary_trunk", "right_pulmonary_artery", "left_pulmonary_artery"],
        female: [],
        role: "primary",
        byStage: {
          2: {
            kind: "stenosis",
            severity: 0.88,
            scaleMultiplier: 1.12,
            mechanism: {
              fa: "انسداد حاد شریان‌های ریوی توسط آمبولی و افزایش ناگهانی فشار ریوی (+۱۲٪).",
              en: "Acute embolic obstruction of pulmonary arteries raising pulmonary pressures (+12%).",
            },
          },
          3: {
            kind: "stenosis",
            severity: 0.96,
            scaleMultiplier: 1.2,
            mechanism: {
              fa: "آمبولی زینی (Saddle PE) با انسداد وسیع تنه ریوی (+۲۰٪ اتساع پیش‌ازانسداد).",
              en: "Massive saddle embolism obstructing pulmonary trunk (+20% proximal distension).",
            },
          },
        },
      },
      {
        fa: "وریدهای فمورال و ایلیاک مشترک (منشأ DVT)",
        en: "Femoral & Common Iliac Veins (DVT Source)",
        male: ["femoral_vein_l", "femoral_vein_r", "common_iliac_vein_l", "common_iliac_vein_r"],
        female: ["common_iliac_vein_l", "common_iliac_vein_r"],
        role: "primary",
        byStage: {
          1: {
            kind: "stenosis",
            severity: 0.78,
            scaleMultiplier: 1.14,
            mechanism: {
              fa: "ترومبوز ورید عمقی (DVT) با اتساع ورید و رکود جریان خون (+۱۴٪).",
              en: "Deep venous thrombosis distending femoral/iliac veins (+14%).",
            },
          },
          2: {
            kind: "stenosis",
            severity: 0.74,
            scaleMultiplier: 1.12,
            mechanism: {
              fa: "باقی‌مانده لخته وریدی پس از کنده شدن آمبولی به سمت قلب راست.",
              en: "Residual deep venous thrombus following proximal embolization.",
            },
          },
          3: {
            kind: "stenosis",
            severity: 0.74,
            scaleMultiplier: 1.12,
            mechanism: {
              fa: "منشأ ترومبوامبولی وریدی فعال در سیستم وریدی عمقی.",
              en: "Active thromboembolic source within deep iliofemoral veins.",
            },
          },
        },
      },
      {
        fa: "بطن راست (اتساع حاد و شوک انسدادی)",
        en: "Right Ventricle (Acute RV Strain)",
        male: ["right_ventricle"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "dilation",
            severity: 0.9,
            scaleMultiplier: 1.24,
            mechanism: {
              fa: "افزایش ناگهانی پس‌بار بطن راست ← اتساع حاد (+۲۴٪) و افت پرشدگی بطن چپ.",
              en: "Sudden RV afterload surge → acute RV dilation (+24%) and obstructive shock.",
            },
          },
        },
      },
      {
        fa: "لوب‌های تحتانی ریه (انفارکتوس خونریزی‌دهنده)",
        en: "Lower Lung Lobes (Pulmonary Infarction)",
        male: ["inferior_lobe_of_right_lung", "inferior_lobe_of_left_lung"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "hemorrhage",
            severity: 0.8,
            mechanism: {
              fa: "انفارکتوس گوه‌ای‌شکل خونریزی‌دهنده در پارانشیم محیطی ریه (درد پلورتیک و هموپتزی).",
              en: "Wedge-shaped hemorrhagic pulmonary infarction causing pleuritic pain and hemoptysis.",
            },
          },
        },
      },
    ],
  },

  "tension-pneumothorax": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: نشت هوا به جنب و کلاپس جزئی ریه", en: "Stage 1: Simple Pleural Air Leak & Partial Collapse" },
        summary: {
          fa: "ورود هوا به فضای جنب باعث از بین رفتن فشار منفی و جمع‌شدگی اولیه ریه راست می‌شود.",
          en: "Air enters the pleural space, breaking negative intrapleural pressure and partially collapsing the lung.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: اثر دریچه یک‌طرفه و کلاپس پیش‌رونده", en: "Stage 2: One-Way Valve Tension & Marked Collapse" },
        summary: {
          fa: "افزایش فشار مثبت جنب در هر دم سبب جمع‌شدگی شدید لوب‌های ریه راست می‌شود.",
          en: "One-way air trapping progressively collapses the right lung lobes with each inspiration.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: کلاپس کامل ریه + شیفت مدیاستن و شوک انسدادی", en: "Stage 3: Complete Collapse + Mediastinal Shift & Obstructive Shock" },
        summary: {
          fa: "فشار شدید بر نای، ورید اجوف تحتانی و قلب راست ← افت بازگشت وریدی و ایست قلبی در صورت عدم دکمپرشن.",
          en: "Severe mediastinal/tracheal shift kinks the vena cava, halting venous return (obstructive shock).",
        },
      },
    ],
    organEffects: [
      {
        fa: "پرده جنب (فشار مثبت حبس هوا)",
        en: "Pleura (Tension Air Space)",
        male: ["pleura"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "effusion",
            severity: 0.62,
            scaleMultiplier: 1.04,
            mechanism: {
              fa: "ورود اولیه هوا به فضای جنب.",
              en: "Initial pleural air entry.",
            },
          },
          2: {
            kind: "effusion",
            severity: 0.84,
            scaleMultiplier: 1.1,
            mechanism: {
              fa: "تجمع پرفشار هوا با مکانیسم دریچه یک‌طرفه (+۱۰٪).",
              en: "Rising positive intrapleural pressure via one-way valve (+10%).",
            },
          },
          3: {
            kind: "effusion",
            severity: 0.96,
            scaleMultiplier: 1.16,
            mechanism: {
              fa: "پنوموتوراکس فشارنده بحرانی (+۱۶٪) — نیازمند سوزن دکمپرشن فوری.",
              en: "Critical tension pneumothorax (+16%) requiring emergent needle decompression.",
            },
          },
        },
      },
      {
        fa: "لوب‌های ریه راست (کلاپس شدید)",
        en: "Right Lung Lobes (Progressive Collapse)",
        male: ["superior_lobe_of_right_lung", "inferior_lobe_of_right_lung"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          1: {
            kind: "atrophy",
            severity: 0.55,
            scaleMultiplier: 0.86,
            mechanism: {
              fa: "جمع‌شدگی اولیه پارانشیم ریه راست (-۱۴٪).",
              en: "Early partial collapse of right lung parenchyma (-14%).",
            },
          },
          2: {
            kind: "atrophy",
            severity: 0.8,
            scaleMultiplier: 0.72,
            mechanism: {
              fa: "کلاپس پیش‌رونده ریه راست (-۲۸٪) با افت شدید تهویه.",
              en: "Progressive right lung collapse (-28%) impairing ventilation.",
            },
          },
          3: {
            kind: "atrophy",
            severity: 0.96,
            scaleMultiplier: 0.6,
            mechanism: {
              fa: "کلاپس کامل ریه راست (-۴۰٪) به سمت ناف ریه.",
              en: "Complete ipsilateral lung collapse (-40%) toward the hilum.",
            },
          },
        },
      },
      {
        fa: "نای و ورید اجوف تحتانی (شیفت و انسداد بازگشت وریدی)",
        en: "Trachea & IVC (Mediastinal Shift & Venous Obstruction)",
        male: ["trachea", "inferior_vena_cava_thoracic_part"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "stenosis",
            severity: 0.9,
            scaleMultiplier: 0.84,
            mechanism: {
              fa: "انحراف نای و خمیدگی ورید اجوف (-۱۶٪) ← قطع بازگشت وریدی و شوک انسدادی.",
              en: "Tracheal shift and vena caval kinking (-16%) → abrupt loss of venous return and shock.",
            },
          },
        },
      },
    ],
  },
};
