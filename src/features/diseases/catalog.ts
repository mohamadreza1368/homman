import type { GenderModel, HeartRhythmId, ManifestOrgan } from "@/lib/schemas";
import type { PathologyOrganRole, PathologySurfacePattern } from "@/stores/sceneStoreTypes";
import { normalizeMedicalSearchTerm } from "./diseaseCorrelationEngine";
import { STAGED_PATHOLOGY_PROFILES } from "./stagedProfiles";

export type DiseaseStage = 1 | 2 | 3;

export type PathologyVisualKind =
  | "ischemia"
  | "inflammation"
  | "fibrosis"
  | "steatosis"
  | "congestion"
  | "dilation"
  | "atrophy"
  | "effusion"
  | "hemorrhage"
  | "stenosis"
  | "demyelination"
  | "stone"
  | "hypertrophy";

export interface DiseaseStageSpec {
  stage: DiseaseStage;
  label: { fa: string; en: string };
  summary: { fa: string; en: string };
}

export interface DiseaseOrganStageEffect {
  kind: PathologyVisualKind;
  severity: number;
  scaleMultiplier?: number;
  surfacePattern?: PathologySurfacePattern;
  mechanism: { fa: string; en: string };
}

export interface DiseaseOrganEffect {
  fa: string;
  en: string;
  male: string[];
  female: string[];
  role: PathologyOrganRole;
  byStage: Partial<Record<DiseaseStage, DiseaseOrganStageEffect>>;
}

export interface ResolvedOrganPathology {
  organId: string;
  labelFa: string;
  labelEn: string;
  kind: PathologyVisualKind;
  severity: number;
  scaleMultiplier?: number;
  surfacePattern?: PathologySurfacePattern;
  role?: PathologyOrganRole;
  mechanismFa?: string;
  mechanismEn?: string;
}

/**
 * Curated clinical pathology definition connecting anatomical structures
 * to diseases documented in Robbins & Cotran Pathologic Basis of Disease (10th ed),
 * Harrison's Principles of Internal Medicine (21st ed), Schwartz's Surgery, and Braunwald's Heart Disease.
 */
export interface Disease {
  id: string;
  category: "cardiovascular" | "respiratory" | "digestive" | "renal" | "nervous" | "endocrine" | "skeletal" | "reproductive";
  name: { fa: string; en: string };
  summary: { fa: string; en: string };
  effect: { fa: string; en: string };
  clinicalSigns?: { fa: string; en: string };
  symptoms?: { fa: string[]; en: string[] };
  redFlags?: { fa: string; en: string };
  diagnosticCriteria?: { fa: string; en: string };
  regionalEffects?: { fa: string; en: string };
  pathologyVisual?: {
    kind: PathologyVisualKind;
    severity: number;
    rhythmId?: HeartRhythmId;
  };
  stages?: DiseaseStageSpec[];
  organEffects?: DiseaseOrganEffect[];
  linkedSurgicalSpaceId?: string;
  linkedMicroAnatomy?: "nephron" | "hepatic_lobule" | "alveolus" | "dental";
  linkedCardiacOverlay?: boolean;
  lastReviewed?: string;
  reviewedBy?: string;
  aliases: string[];
  source: string;
  sites: {
    fa: string;
    en: string;
    male: string[];
    female: string[];
  }[];
}

export const diseases: Disease[] = [
  // ==========================================
  // CARDIOVASCULAR (قلبی - عروقی)
  // ==========================================
  {
    id: "myocardial-infarction",
    category: "cardiovascular",
    name: { fa: "انفارکتوس حاد میوکارد (سکته قلبی)", en: "Acute Myocardial Infarction" },
    summary: {
      fa: "نکروز ایسکمیک پیش‌رونده در بافت میوکارد ناشی از انسداد حاد شریان‌های کرونر (عمدتاً بر اثر پارگی پلاک آترواسکلروتیک و ترومبوز ثانویه).",
      en: "Ischemic necrosis of myocardial tissue caused by acute occlusion of coronary arteries, typically following atherosclerotic plaque rupture.",
    },
    effect: {
      fa: "کاهش حاد قدرت انقباضی بطن چپ، آریتمی‌های کشنده، نارسایی حاد پمپاژ قلبی و در موارد شدید شوک کاردیوژنیک.",
      en: "Acute loss of left ventricular contractile power, lethal arrhythmias, pump failure, and potentially cardiogenic shock.",
    },
    clinicalSigns: {
      fa: "درد فشاری پشت جناغ، انتشار به بازوی چپ، تنگی نفس و تغییرات قطعه ST در نوار قلب.",
      en: "Substernal crushing chest pain radiating to the left arm, dyspnea, and ST-segment elevations.",
    },
    symptoms: {
      fa: ["درد فشاری شدید پشت جناغ (>۲۰ دقیقه)", "تعریق سرد (دیافورز)", "تهوع و تنگی نفس", "اضطراب و احساس مرگ قریب‌الوقوع"],
      en: ["Crushing substernal chest pain (>20 min)", "Diaphoresis (cold sweat)", "Dyspnea & nausea", "Sense of impending doom"],
    },
    regionalEffects: {
      fa: "انتشار درد به بازوی چپ، گردن، فک تحتانی و اپی‌گاستر (درماتوم‌های T1-T4) + افت پرفیوژن مغزی و کلیوی.",
      en: "Pain radiation to left arm, neck, jaw & epigastrium (T1–T4 dermatomes) + systemic hypoperfusion.",
    },
    diagnosticCriteria: {
      fa: "صعود تروپونین I/T + صعود/نزول ST در دو لید مجاور ECG (STEMI/NSTEMI).",
      en: "Elevated cardiac Troponin I/T + ST-segment elevation/depression in ≥2 contiguous ECG leads.",
    },
    redFlags: {
      fa: "افت فشار خون، ادم حاد ریه، آریتمی بطنی (VT/VF) — نیاز به PCI فوری (<۹۰ دقیقه).",
      en: "Hypotension, acute pulmonary edema, VT/VF — immediate PCI (<90 min) required.",
    },
    pathologyVisual: { kind: "ischemia", severity: 0.92, rhythmId: "ventricular_tachycardia" },
    linkedCardiacOverlay: true,
    aliases: ["سکته قلبی", "حمله قلبی", "میوکارد", "کرونر", "infarction", "heart attack", "mi", "coronary"],
    source: "Robbins & Cotran 10th Ed, Ch 12 (The Heart) / Harrison's 21st Ed, Ch 269",
    sites: [
      {
        fa: "بطن چپ",
        en: "Left ventricle",
        male: ["left_ventricle", "inferior_papillary_muscle_of_left_ventricle"],
        female: [],
      },
      {
        fa: "شریان کرونر چپ",
        en: "Left coronary artery",
        male: ["left_coronary_artery", "circumflex_artery_of_heart"],
        female: [],
      },
      {
        fa: "شریان کرونر راست",
        en: "Right coronary artery",
        male: ["right_coronary_artery"],
        female: [],
      },
    ],
  },
  {
    id: "coronary-atherosclerosis",
    category: "cardiovascular",
    name: { fa: "آترواسکلروز عروق کرونر (تصلب شرایین)", en: "Coronary Atherosclerosis" },
    summary: {
      fa: "تجمع تدریجی لیپیدها، ماکروفاژها و بافت فیبروزه در لایه انتیما شریان‌های کرونر که سبب تنگی لومن و کاهش پرفیوژن خونی میوکارد می‌شود.",
      en: "Progressive accumulation of fibrofatty atheromatous plaques within coronary intima, causing luminal narrowing and hypoperfusion.",
    },
    effect: {
      fa: "ایسکمی مزمن بافت قلب، آنژین صدری پایدار و ناپایدار و مستعدسازی قلب برای حوادث ترومبوتیک حاد.",
      en: "Chronic myocardial ischemia, stable and unstable angina, and high predisposition to acute thrombosis.",
    },
    symptoms: {
      fa: ["درد فشاری قفسه سینه حین فعالیت (آنژین پایدار)", "تنگی نفس فعالیتی", "تسکین درد با استراحت یا نیتروگلیسیرین زیرزبانی"],
      en: ["Exertional substernal chest pressure (stable angina)", "Exertional dyspnea", "Relief within minutes by rest or sublingual nitroglycerin"],
    },
    regionalEffects: {
      fa: "تنگی شریان‌های کرونر چپ/راست و آئورت صعودی ← ایسکمی ساب‌اندوکارد در افزایش نیاز اکسیژن میوکارد.",
      en: "Coronary luminal stenosis → demand-induced subendocardial ischemia.",
    },
    diagnosticCriteria: {
      fa: "تست ورزش / اسکن پرفیوژن میوکارد + آنژیوگرافی کرونری (تنگی ≥۷۰٪ شریان اصلی یا ≥۵۰٪ تنه اصلی چپ).",
      en: "Stress test / Myocardial perfusion imaging + Coronary angiography (≥70% stenosis or ≥50% LMCA).",
    },
    pathologyVisual: { kind: "stenosis", severity: 0.78 },
    linkedCardiacOverlay: true,
    aliases: ["تصلب شرایین", "گرفتگی رگ", "آتروم", "پلاک کرونری", "atheroma", "cad", "atherosclerosis"],
    source: "Harrison's Principles of Internal Medicine 21st Ed, Ch 267",
    sites: [
      {
        fa: "شریان‌های کرونر",
        en: "Coronary arteries",
        male: ["left_coronary_artery", "right_coronary_artery", "circumflex_artery_of_heart"],
        female: [],
      },
      {
        fa: "آئورت صعودی",
        en: "Ascending aorta",
        male: ["ascending_aorta"],
        female: [],
      },
    ],
  },
  {
    id: "aortic-aneurysm",
    category: "cardiovascular",
    name: { fa: "آنوریسم آئورت", en: "Aortic Aneurysm" },
    summary: {
      fa: "اتساع دائمی و غیرطبیعی تمام لایه‌های جدار آئورت (به قطر بیش از ۵۰٪ نرمال) در نواحی صعودی، قوس، قفسه سینه یا شکم.",
      en: "Permanent pathological dilatation involving all three layers of the aortic wall in thoracic or abdominal segments.",
    },
    effect: {
      fa: "خطر فاجعه‌بار پارگی حاد جدار، خونریزی وسیع داخلی، ترومبوآمبولی شریانی و مرگ ناگهانی.",
      en: "Catastrophic risk of rupture, massive internal exsanguination, distal thromboembolism, and sudden death.",
    },
    symptoms: {
      fa: ["اغلب بدون علامت تا زمان پارگی", "احساس توده ضربان‌دار در شکم", "درد مبهم شکم یا کمر"],
      en: ["Often asymptomatic until rupture", "Pulsatile abdominal mass", "Deep abdominal or flank/back ache"],
    },
    regionalEffects: {
      fa: "اتساع جدار آئورت شکمی زیرشاخه کلیوی یا آئورت توراسیک ← فشار بر مهره‌ها و عروق مجاور.",
      en: "Infrarenal/thoracic wall dilation → compression of adjacent vertebrae/vessels & mural thrombus.",
    },
    diagnosticCriteria: {
      fa: "سونوگرافی شکم (قطر آئورت ≥۳.۰ cm) + CT آنژیوگرافی؛ جراحی در قطر ≥۵.۵ cm یا رشد >۰.۵ cm در ۶ ماه.",
      en: "Abdominal US (diameter ≥3.0 cm) + CTA; repair indicated at ≥5.5 cm or >0.5 cm/6mo growth.",
    },
    redFlags: {
      fa: "سه‌گانه پارگی AAA: درد شدید شکم/کمر + افت فشار خون + توده ضربان‌دار ← اتاق عمل فوری.",
      en: "Ruptured AAA triad: severe abdominal/back pain + hypotension + pulsatile mass → emergent OR.",
    },
    pathologyVisual: { kind: "hemorrhage", severity: 0.85 },
    aliases: ["آنوریسم", "پارگی آئورت", "اتساع آئورت", "aorta", "aneurysm", "aaa"],
    source: "Cecil Textbook of Medicine 27th Ed, Ch 64",
    sites: [
      {
        fa: "آئورت شکمی",
        en: "Abdominal aorta",
        male: ["abdominal_aorta"],
        female: ["descending_aorta_lower"],
      },
      {
        fa: "آئورت قفسه سینه و قوس",
        en: "Thoracic aorta & arch",
        male: ["thoracic_aorta", "aortic_arch", "ascending_aorta"],
        female: ["descending_aorta_upper"],
      },
    ],
  },
  {
    id: "mitral-valve-stenosis",
    category: "cardiovascular",
    name: { fa: "تنگی و افتادگی دریچه میترال", en: "Mitral Valve Stenosis & Prolapse" },
    summary: {
      fa: "باریک‌شدن دهانه جریان ورودی به بطن چپ ناشی از فیبروز یا رسوب کلسیم (اغلب متعاقب روماتیسم قلبی) یا پس‌زدگی جریان خون در سیستول.",
      en: "Narrowing of the mitral orifice restricting inflow into the left ventricle, or systolic ballooning causing regurgitation.",
    },
    effect: {
      fa: "افزایش فشار و اتساع دهلیز چپ، احتقان و ادم ریوی، و فیبریلاسیون دهلیزی مقاوم.",
      en: "Elevated left atrial pressure and dilation, pulmonary congestion/edema, and secondary atrial fibrillation.",
    },
    symptoms: {
      fa: ["تنگی نفس فعالیتی و ارتوپنه", "تپش قلب", "خلط خونی (هموپتزی) و گرفتگی صدا (نشانگان اورتنر)"],
      en: ["Exertional dyspnea & orthopnea", "Palpitations", "Hemoptysis & hoarseness (Ortner syndrome)"],
    },
    regionalEffects: {
      fa: "تنگی لت‌های میترال ← اتساع پیش‌رونده دهلیز چپ ← فشار بر مری و عصب راجعه حنجره + احتقان ریه.",
      en: "Mitral orifice narrowing → LA enlargement → pulmonary venous hypertension & atrial remodeling.",
    },
    diagnosticCriteria: {
      fa: "اکوکاردیوگرافی داپلر (مساحت دریچه < ۱.۵ cm²) + Opening Snap و رامبل دیاستولیک در قله قلب.",
      en: "Doppler Echo (MVA <1.5 cm²) + Opening snap followed by mid-diastolic rumble at apex.",
    },
    pathologyVisual: { kind: "stenosis", severity: 0.8, rhythmId: "mitral_stenosis" },
    linkedCardiacOverlay: true,
    aliases: ["دریچه میترال", "پرولاپس میترال", "تنگی میترال", "روماتیسم قلبی", "mitral", "mvp"],
    source: "Robbins & Cotran 10th Ed, Ch 12",
    sites: [
      {
        fa: "دریچه دهلیزی-بطنی چپ (میترال)",
        en: "Mitral valve leaflets",
        male: ["posterior_leaflet_of_left_atrioventricular_valve"],
        female: [],
      },
      {
        fa: "دهلیز چپ",
        en: "Left atrium",
        male: ["left_atrium"],
        female: [],
      },
    ],
  },
  {
    id: "atrial-fibrillation",
    category: "cardiovascular",
    name: { fa: "فیبریلاسیون دهلیزی (AF)", en: "Atrial Fibrillation" },
    summary: {
      fa: "شایع‌ترین تاکی‌آریتمی فوق‌بطنی با فعال‌سازی الکتریکی کاملاً نامنظم، ریزموج و آشفته در دهلیزها (۴۰۰ تا ۶۰۰ ضربه در دقیقه).",
      en: "The most common supraventricular tachyarrhythmia characterized by chaotic, uncoordinated atrial micro-reentry waves.",
    },
    effect: {
      fa: "فقدان سیستول موثر دهلیزی (از دست رفتن Atrial Kick)، رکود خون در گوشک دهلیز و خطر بالای تشکیل ترومبوس و سکته مغزی آمبولیک.",
      en: "Loss of effective atrial contraction (atrial kick), blood stasis in left atrial appendage, and high stroke risk.",
    },
    symptoms: {
      fa: ["تپش قلب نامنظم (لرزش در قفسه سینه)", "خستگی و سرگیجه", "تنگی نفس"],
      en: ["Irregular palpitations ('fluttering')", "Fatigue & lightheadedness", "Dyspnea"],
    },
    regionalEffects: {
      fa: "لرزش آشفته دهلیز راست و چپ ← تشکیل لخته در گوشک دهلیز چپ ← خطر آمبولی به شریان‌های مغزی.",
      en: "Chaotic atrial activation → LAA thrombus formation → cardioembolic stroke risk.",
    },
    diagnosticCriteria: {
      fa: "ECG: ریتم کاملاً نامنظم (Irregularly Irregular)، نبود موج P واضح و فواصل R-R متغیر.",
      en: "ECG: Irregularly irregular R-R intervals with absent distinct P waves (fibrillatory baseline).",
    },
    redFlags: {
      fa: "AF با ناپایداری همودینامیک (افت فشار، درد قفسه سینه یا ادم ریه) ← کاردیوورژن الکتریکی سنکرون فوری.",
      en: "Unstable AF (hypotension, ischemia, acute HF) → immediate synchronized DC cardioversion.",
    },
    pathologyVisual: { kind: "ischemia", severity: 0.78, rhythmId: "atrial_fibrillation" },
    linkedCardiacOverlay: true,
    aliases: ["آریتمی", "تپش قلب", "فیبریلاسیون", "ای اف", "afib", "arrhythmia"],
    source: "Basic Arrhythmias 8th Ed (2025) / Harrison's Ch 245",
    sites: [
      {
        fa: "دهلیز راست و چپ",
        en: "Atria",
        male: ["right_atrium", "left_atrium"],
        female: [],
      },
    ],
  },

  // ==========================================
  // RESPIRATORY (تنفسی و ریه)
  // ==========================================
  {
    id: "pneumonia",
    category: "respiratory",
    name: { fa: "ذات‌الریه / پنومونی حاد باکتریال", en: "Bacterial Pneumonia" },
    summary: {
      fa: "عفونت حاد پارانشیم ریه (آلوئول‌ها و برونشیول‌ها) که با ارتشاح اگزودای التهابی چرکی، نوتروفیل‌ها و قوام‌یافتگی (Consolidation) مشخص می‌شود.",
      en: "Acute infection of pulmonary parenchyma marked by intra-alveolar purulent exudate, consolidation, and neutrophil recruitment.",
    },
    effect: {
      fa: "کاهش شدید سطح تبادل اکسیژن و دی‌اکسید کربن، هیپوکسمی، تب، سرفه خلط‌دار و درد پلورتیک قفسه سینه.",
      en: "Impaired alveolar gas exchange, severe hypoxemia, productive cough, fever, and pleuritic chest pain.",
    },
    symptoms: {
      fa: ["تب و لرز ناگهانی", "سرفه با خلط چرکی یا زنگاری", "تنگی نفس و درد پلورتیک قفسه سینه"],
      en: ["Sudden fever & rigors", "Productive purulent/rusty sputum", "Dyspnea & pleuritic chest pain"],
    },
    regionalEffects: {
      fa: "تجمع اگزودای التهابی در آلوئول‌های لوب ریه ← افزایش فریمیتوس لمسی، ماتیته در دق و کراکل در سمع.",
      en: "Lobar alveolar consolidation → increased tactile fremitus, dullness to percussion & bronchial breath sounds.",
    },
    diagnosticCriteria: {
      fa: "ارتشاح جدید ریه در CXR + علائم بالینی عفونت؛ ارزیابی شدت با امتیاز CURB-65.",
      en: "New infiltrate on Chest X-ray + acute respiratory signs; severity stratified by CURB-65.",
    },
    redFlags: {
      fa: "امتیاز CURB-65 ≥۳، هیپوکسمی شدید (SpO2 <۹۰٪) یا افت فشار خون ← بستری ICU.",
      en: "CURB-65 ≥3, SpO2 <90%, or septic shock → ICU admission.",
    },
    pathologyVisual: { kind: "inflammation", severity: 0.85 },
    linkedMicroAnatomy: "alveolus",
    aliases: ["سینه پهلو", "عفونت ریه", "پنومونی", "lung infection", "pneumonia"],
    source: "Robbins & Cotran 10th Ed, Ch 15 / Cecil Ch 85",
    sites: [
      {
        fa: "لوب‌های ریه چپ",
        en: "Left lung lobes",
        male: ["superior_lobe_of_left_lung", "inferior_lobe_of_left_lung"],
        female: [],
      },
      {
        fa: "لوب‌های ریه راست",
        en: "Right lung lobes",
        male: ["superior_lobe_of_right_lung", "middle_lobe_of_right_lung", "inferior_lobe_of_right_lung"],
        female: [],
      },
    ],
  },
  {
    id: "copd-emphysema",
    category: "respiratory",
    name: { fa: "بیماری انسدادی مزمن ریه (COPD و آمفیزم)", en: "Chronic Obstructive Pulmonary Disease & Emphysema" },
    summary: {
      fa: "تخریب دائمی دیواره‌های آلوئولی دیستال بدون فیبروز آشکار، همراه با التهاب و ترشح بیش از حد موکوس در راه‌های هوایی کوچک.",
      en: "Permanent destruction of alveolar walls distal to terminal bronchioles with loss of elastic recoil and airflow obstruction.",
    },
    effect: {
      fa: "به دام افتادن هوا در ریه‌ها (Air Trapping)، کاهش الاستیسیته برگشتی، تنگی نفس پیش‌رونده، قفسه سینه بشکه‌ای و هیپرکاپنی.",
      en: "Expiratory airflow limitation, dynamic hyperinflation (barrel chest), progressive exertional dyspnea, and hypercapnia.",
    },
    symptoms: {
      fa: ["تنگی نفس پیش‌رونده فعالیتی", "سرفه مزمن خلط‌دار (>۳ ماه در ۲ سال متوالی)", "تنفس با لب‌های غنچه‌شده"],
      en: ["Progressive exertional dyspnea", "Chronic productive cough", "Pursed-lip breathing"],
    },
    regionalEffects: {
      fa: "تخریب سپتوم آلوئولی و انسداد نایژه‌ها ← هیپرانفلاسیون ریه، مسطح‌شدن دیافراگم و قفسه سینه بشکه‌ای.",
      en: "Alveolar wall destruction & small airway narrowing → hyperinflation, flattened diaphragm & barrel chest.",
    },
    diagnosticCriteria: {
      fa: "اسپیرومتری پس از برونکودیلاتور: نسبت FEV1/FVC < ۰.۷۰ (طبقه‌بندی GOLD).",
      en: "Post-bronchodilator spirometry: FEV1/FVC < 0.70 (GOLD staging).",
    },
    pathologyVisual: { kind: "fibrosis", severity: 0.78 },
    linkedMicroAnatomy: "alveolus",
    aliases: ["آمفیزم", "انسداد ریه", "برونشیت مزمن", "سی او پی دی", "emphysema", "copd", "bronchitis"],
    source: "Harrison's 21st Ed, Ch 286 / Robbins Ch 15",
    sites: [
      {
        fa: "نایژه‌ها و ریه",
        en: "Bronchi & Lung Lobes",
        male: ["left_main_bronchus", "right_main_bronchus", "superior_lobe_of_right_lung", "superior_lobe_of_left_lung"],
        female: [],
      },
    ],
  },
  {
    id: "asthma",
    category: "respiratory",
    name: { fa: "آسم برونشیال", en: "Bronchial Asthma" },
    summary: {
      fa: "بیماری التهابی مزمن مجاری هوایی همراه با بیش‌فعالی راه‌های تنفسی (Hyperresponsiveness) و اسپاسم متناوب عضلات صاف برونش.",
      en: "Chronic airway inflammatory disorder driven by eosinophils and mast cells, causing episodic bronchoconstriction and airway remodeling.",
    },
    effect: {
      fa: "حملات حاد خس‌خس سینه (Wheezing)، تنگی نفس، سرفه شبانه و تنگی منتشر و قابل برگشت راه‌های هوایی.",
      en: "Episodic wheezing, chest tightness, reversible airway obstruction, and excessive mucus plugging.",
    },
    symptoms: {
      fa: ["خس‌خس بازدمی سینه (Wheezing)", "سرفه خشک (به‌ویژه شبانه و با ورزش)", "احساس تنگی در قفسه سینه"],
      en: ["Expiratory wheezing", "Dry nocturnal/exercise cough", "Chest tightness & dyspnea"],
    },
    regionalEffects: {
      fa: "انقباض عضلات صاف نای و برونش‌های اصلی + ادم مخاطی ← افزایش شدید مقاومت راه‌های هوایی.",
      en: "Bronchospasm of trachea & main bronchi + mucosal edema → reversible expiratory airflow obstruction.",
    },
    diagnosticCriteria: {
      fa: "اسپیرومتری: کاهش FEV1/FVC با برگشت‌پذیری قابل توجه پس از سالبوتامول (افزایش FEV1 ≥۱۲٪ و ۲۰۰ mL).",
      en: "Spirometry: ≥12% and ≥200 mL increase in FEV1 post-bronchodilator (or positive methacholine challenge).",
    },
    redFlags: {
      fa: "سینه خاموش (Silent Chest)، ناتوانی در ادای جملات، سیانوز یا تغییر هوشیاری ← آسم تهدیدکننده حیات.",
      en: "Silent chest, inability to speak full sentences, cyanosis, or altered mental status → life-threatening asthma.",
    },
    pathologyVisual: { kind: "stenosis", severity: 0.72 },
    linkedMicroAnatomy: "alveolus",
    aliases: ["آسم", "تنگی نفس", "اسپاسم نایژه", "asthma", "bronchospasm"],
    source: "Harrison's 21st Ed, Ch 287",
    sites: [
      {
        fa: "نایژه اصلی چپ",
        en: "Left main bronchus",
        male: ["left_main_bronchus"],
        female: [],
      },
      {
        fa: "نایژه اصلی راست",
        en: "Right main bronchus",
        male: ["right_main_bronchus"],
        female: [],
      },
      {
        fa: "نای (تراشه)",
        en: "Trachea",
        male: ["trachea"],
        female: [],
      },
    ],
  },
  {
    id: "pleural-effusion",
    category: "respiratory",
    name: { fa: "پلوریت و افیوژن پلورال (آب آوردن ریه)", en: "Pleuritis & Pleural Effusion" },
    summary: {
      fa: "تجمع غیرطبیعی مایع ترانسودا یا اگزودا در فضای میان لایه جداری و احشایی پلور ناشی از التهاب، نارسایی قلبی یا بدخیمی.",
      en: "Pathological accumulation of transudative or exudative fluid in the pleural cavity between visceral and parietal pleurae.",
    },
    effect: {
      fa: "کاهش حجم اتساع ریه (کمپرس ریه)، آتلکتازی فشاری، درد تیرکشنده پلورتیک هنگام تنفس و کاهش صداهای ریوی در سمع.",
      en: "Compressive atelectasis, reduced vital capacity, pleuritic chest friction rub, and dullness to percussion.",
    },
    symptoms: {
      fa: ["تنگی نفس پیش‌رونده", "درد تیز پلورتیک (با دم عمیق بدتر می‌شود)", "سرفه خشک"],
      en: ["Progressive dyspnea", "Sharp pleuritic chest pain (worse on inspiration)", "Dry cough"],
    },
    regionalEffects: {
      fa: "تجمع مایع در فضای پلور ← ماتیته سنگی در دق، کاهش فریمیتوس لمسی و محوشدن زاویه کوستوفرنیک.",
      en: "Pleural space fluid accumulation → stony dullness to percussion, absent fremitus & blunted costophrenic angle.",
    },
    diagnosticCriteria: {
      fa: "توراسنتز تشخیصی با معیارهای Light (نسبت پروتئین پلور/سرم >۰.۵ یا LDH >۰.۶ برای افتراق اگزودا از ترانسودا).",
      en: "Diagnostic thoracentesis with Light's Criteria (pleural/serum protein >0.5 or LDH >0.6 for exudate).",
    },
    pathologyVisual: { kind: "effusion", severity: 0.8 },
    aliases: ["پلوریت", "افیوژن", "آب آوردن ریه", "پرده جنب", "pleura", "pleural effusion"],
    source: "Cecil Textbook of Medicine 27th Ed, Ch 89",
    sites: [
      {
        fa: "پرده پلور (جنب)",
        en: "Pleura",
        male: ["pleura"],
        female: [],
      },
    ],
  },

  // ==========================================
  // GASTROINTESTINAL & HEPATOBILIARY (گوارش، کبد و لوزالمعده)
  // ==========================================
  {
    id: "appendicitis",
    category: "digestive",
    name: { fa: "آپاندیسیت حاد", en: "Acute Appendicitis" },
    summary: {
      fa: "التهاب و عفونت حاد مخاط و جدار آپاندیس ورمی‌فرم ناشی از انسداد لومن توسط فکالیت (سنگ مدفوعی)، هیپرپلازی لنفاوی یا تومور.",
      en: "Acute suppurative inflammation of the vermiform appendix lumen, initiated primarily by fecalith obstruction.",
    },
    effect: {
      fa: "ایسکمی دیواره، پرفوراسیون (سوراخ شدن)، پریتونیت عمومی مهلک و آبسه‌های متعدد داخل صفاقی در صورت عدم جراحی فوری.",
      en: "Transmural ischemia, wall gangrene, perforation into the peritoneal cavity, and life-threatening peritonitis.",
    },
    clinicalSigns: {
      fa: "درد دور ناف که به ناحیه ایلیاک راست (نقطه مک‌بورنی) منتقل می‌شود، تب و حساسیت بازگشتی (Rebound tenderness).",
      en: "Periumbilical pain migrating to the right lower quadrant (McBurney point), rebound tenderness, and anorexia.",
    },
    symptoms: {
      fa: ["درد مبهم دور ناف با مهاجرت به ربع تحتانی راست (RLQ)", "بی‌اشتهایی و تهوع", "تب خفیف"],
      en: ["Periumbilical pain migrating to RLQ", "Anorexia & nausea", "Low-grade fever"],
    },
    regionalEffects: {
      fa: "التهاب آپاندیس ورمی‌فرم و مزوآپاندیس ← تحریک صفاق جداری در نقطه مک‌بورنی (علامت Rovsing، Psoas و Obturator).",
      en: "Vermiform appendix inflammation → parietal peritonitis at McBurney's point (Rovsing/Psoas signs).",
    },
    diagnosticCriteria: {
      fa: "امتیاز Alvarado (≥۷ احتمال بالا) + CT شکم با کنتراست (قطر آپاندیس >۶ mm و التهاب چربی اطراف).",
      en: "Alvarado Score (≥7 high probability) + Abdominal CT (appendiceal diameter >6 mm, periappendiceal fat stranding).",
    },
    redFlags: {
      fa: "دفاع شکمی منتشر (Board-like rigidity) و تب بالا ← پرفوراسیون آپاندیس و پریتونیت عمومی.",
      en: "Diffuse abdominal rigidity & high fever → appendiceal perforation and generalized peritonitis.",
    },
    pathologyVisual: { kind: "inflammation", severity: 0.88 },
    aliases: ["آپاندیس", "آپاندیسیت", "درد پهلو راست", "appendix", "appendicitis"],
    source: "Robbins & Cotran 10th Ed, Ch 17 / Harrison's Ch 330",
    sites: [
      {
        fa: "آپاندیس ورمی‌فرم",
        en: "Vermiform appendix",
        male: ["vermiform_appendix", "meso_appendix"],
        female: ["vermiform_appendix"],
      },
      {
        fa: "کولون صعودی (ناحیه سکوم)",
        en: "Ascending colon (cecal junction)",
        male: ["ascending_colon"],
        female: ["caecum"],
      },
    ],
  },
  {
    id: "cirrhosis",
    category: "digestive",
    name: { fa: "سیروز کبدی", en: "Cirrhosis" },
    summary: {
      fa: "مرحله نهایی بیماری‌های مزمن کبدی با تخریب معماری طبیعی لوبولار، تشکیل گره‌های بازسازی‌کننده (Nodules) و رسوب متراکم کلاژن.",
      en: "End-stage chronic liver pathology marked by diffuse parenchymal nodular architectural distortion and dense collagen bridging.",
    },
    effect: {
      fa: "افزایش فشار ورید پورت (Portal Hypertension)، آسیت شدید شکمی، واریس‌های مری و نارسایی کبد با زردی و آنسفالوپاتی.",
      en: "Portal hypertension, abdominal ascites, esophageal varices, hepatic encephalopathy, and jaundice.",
    },
    symptoms: {
      fa: ["خستگی و ضعف مزمن", "زردی پوست و صلبیه (ایکتر)", "اتساع شکم ناشی از آسیت", "کبودی آسان و ادم پا"],
      en: ["Chronic fatigue", "Jaundice & scleral icterus", "Abdominal distension (ascites)", "Easy bruising & peripheral edema"],
    },
    regionalEffects: {
      fa: "فیبروز منتشر لوبول‌های کبدی ← افزایش مقاومت پورت ← اسپلنومگالی، واریس مری و شانت پورتوسیستمیک.",
      en: "Hepatic lobular fibrosis → portal hypertension → splenomegaly, esophageal varices & caput medusae.",
    },
    diagnosticCriteria: {
      fa: "امتیاز Child-Pugh / MELD + الاستوگرافی کبد (FibroScan) و بیوپسی (فیبروز پُل‌زننده و ندول‌های بازسازی).",
      en: "Child-Pugh / MELD score + Transient elastography (FibroScan) or biopsy (bridging fibrosis & regenerative nodules).",
    },
    redFlags: {
      fa: "استفراغ خونی (واریس مری)، گیجی و آستریکس (آنسفالوپاتی) یا تب و درد شکم (پریتونیت باکتریال خودبه‌خودی SBP).",
      en: "Hematemesis (variceal bleed), asterixis/confusion (HE), or fever/ascitic pain (SBP).",
    },
    pathologyVisual: { kind: "fibrosis", severity: 0.85 },
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: کبد چرب / فیبروز اولیه (F1-F2)", en: "Stage 1: Steatosis / Early Fibrosis (F1-F2)" },
        summary: {
          fa: "تجمع چربی درون هپاتوسیت‌ها باعث بزرگی خفیف (هپاتومگالی) و زردی پارانشیم کبد می‌شود؛ فشار پورت هنوز طبیعی است.",
          en: "Hepatocellular lipid accumulation causes mild fatty hepatomegaly and yellow-ochre discoloration; portal pressure remains near normal.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: سیروز جبران‌شده (Child-Pugh A/B)", en: "Stage 2: Compensated Cirrhosis (Child-Pugh A/B)" },
        summary: {
          fa: "فیبروز پل‌زننده و ندول‌های بازسازی باعث شروع چروکیدگی لوب راست، هیپرتروفی جبرانی لوب کودیت، اتساع ورید پورت و احتقان اولیه طحال و معده می‌شود.",
          en: "Bridging fibrosis and regenerative nodules initiate right-lobe shrinkage, caudate lobe hypertrophy, portal vein dilation, and early splenic/gastric congestion.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: سیروز جبران‌نشده (Child-Pugh C)", en: "Stage 3: Decompensated Cirrhosis (Child-Pugh C)" },
        summary: {
          fa: "کبد کوچک و به‌شدت ندولار (Hobnail) همراه با هیپرتانسیون شدید پورت، اسپلنومگالی، واریس مری و اتساع آزیگوس، گاستروپاتی پورت و ایسکمی کلیوی (سندرم هپاتورنال).",
          en: "Shrunken hobnail macronodular liver with severe portal hypertension, congestive splenomegaly, distal esophageal varices & azygos dilation, portal gastropathy, and hepatorenal cortical ischemia.",
        },
      },
    ],
    organEffects: [
      {
        fa: "کبد (پارانشیم اصلی)",
        en: "Liver (Main Parenchyma)",
        male: ["liver"],
        female: ["bare_area_of_liver", "diaphragmatic_surface_of_liver"],
        role: "primary",
        byStage: {
          1: {
            kind: "steatosis",
            severity: 0.58,
            scaleMultiplier: 1.08,
            surfacePattern: "smooth",
            mechanism: {
              fa: "تجمع تری‌گلیسیرید در هپاتوسیت‌ها (استئاتوز) ← بزرگی خفیف (+۸٪) و رنگ زرد-اخرایی کبد.",
              en: "Hepatocyte steatosis → mild hepatomegaly (+8%) and yellow-ochre fatty parenchyma.",
            },
          },
          2: {
            kind: "fibrosis",
            severity: 0.78,
            scaleMultiplier: 0.93,
            surfacePattern: "nodular",
            mechanism: {
              fa: "فیبروز پل‌زننده و ندول‌های بازسازی ← سفتی بافت، سطح ندولار و شروع چروکیدگی (-۷٪).",
              en: "Bridging collagen septa & regenerative nodules → firm nodular surface and early atrophy (-7%).",
            },
          },
          3: {
            kind: "fibrosis",
            severity: 0.96,
            scaleMultiplier: 0.84,
            surfacePattern: "nodular",
            mechanism: {
              fa: "چروکیدگی شدید (-۱۶٪) و نمای Hobnail با ندول‌های درشت و بافت فیبروتیک متراکم.",
              en: "Marked parenchymal shrinkage (-16%) with coarse hobnail macronodules and dense fibrotic stiffness.",
            },
          },
        },
      },
      {
        fa: "لوب کودیت کبد (سگمان I)",
        en: "Caudate Lobe (Segment I)",
        male: ["posterior_segment_of_liver_i"],
        female: [],
        role: "primary",
        byStage: {
          2: {
            kind: "hypertrophy",
            severity: 0.45,
            scaleMultiplier: 1.12,
            surfacePattern: "nodular",
            mechanism: {
              fa: "هیپرتروفی جبرانی (+۱۲٪) به دلیل تخلیه وریدی مستقیم لوب کودیت به IVC.",
              en: "Compensatory hypertrophy (+12%) preserved by direct venous drainage into the IVC.",
            },
          },
          3: {
            kind: "hypertrophy",
            severity: 0.68,
            scaleMultiplier: 1.22,
            surfacePattern: "nodular",
            mechanism: {
              fa: "هیپرتروفی بارز لوب کودیت (+۲۲٪) هم‌زمان با آتروفی لوب راست (نشانه کلاسیک رادیولوژی سیروز).",
              en: "Pronounced caudate lobe hypertrophy (+22%) alongside right-lobe atrophy (classic cirrhosis imaging sign).",
            },
          },
        },
      },
      {
        fa: "ورید پورت کبدی",
        en: "Hepatic Portal Vein",
        male: ["hepatic_portal_vein"],
        female: ["hepatic_portal_vein", "right_branch_of_hepatic_portal_vein", "left_branch_of_hepatic_portal_vein"],
        role: "secondary_hemodynamic",
        byStage: {
          2: {
            kind: "dilation",
            severity: 0.62,
            scaleMultiplier: 1.16,
            mechanism: {
              fa: "افزایش مقاومت سینوزوئیدی کبد ← افزایش فشار پورت (>۱۰ mmHg) و اتساع ورید پورت (+۱۶٪).",
              en: "Elevated sinusoidal resistance → portal hypertension (>10 mmHg) and portal trunk dilation (+16%).",
            },
          },
          3: {
            kind: "dilation",
            severity: 0.92,
            scaleMultiplier: 1.3,
            mechanism: {
              fa: "هیپرتانسیون شدید پورت (>۱۲ mmHg) با اتساع برجسته (+۳۰٪)، احتقان وریدی و جریان کند/معکوس.",
              en: "Severe portal hypertension (>12 mmHg) with marked dilation (+30%), venous engorgement, and sluggish/hepatofugal flow.",
            },
          },
        },
      },
      {
        fa: "طحال (اسپلنومگالی احتقانی)",
        en: "Spleen (Congestive Splenomegaly)",
        male: ["spleen"],
        female: ["diaphragmatic_surface_of_spleen", "hilum_of_spleen"],
        role: "secondary_hemodynamic",
        byStage: {
          2: {
            kind: "congestion",
            severity: 0.54,
            scaleMultiplier: 1.16,
            mechanism: {
              fa: "پس‌زدگی فشار از ورید پورت به ورید طحالی ← شروع احتقان و بزرگی خفیف طحال (+۱۶٪).",
              en: "Retrograde portal venous pressure into splenic vein → early congestive enlargement (+16%).",
            },
          },
          3: {
            kind: "congestion",
            severity: 0.9,
            scaleMultiplier: 1.38,
            mechanism: {
              fa: "اسپلنومگالی احتقانی شدید (+۳۸٪) ← پرخونی پولپ قرمز، هیپراسپلنیسم و کاهش پلاکت (ترومبوسیتوپنی).",
              en: "Severe congestive splenomegaly (+38%) → red-pulp engorgement, hypersplenism, and thrombocytopenia.",
            },
          },
        },
      },
      {
        fa: "مری (واریس‌های تحتانی مری)",
        en: "Esophagus (Distal Varices)",
        male: ["oesophagus"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "hemorrhage",
            severity: 0.86,
            scaleMultiplier: 1.1,
            mechanism: {
              fa: "شانت پورتوسیستمیک از ورید معدی چپ به شبکه زیرمخاطی دیستال مری ← واریس متسع با خطر خونریزی کشنده.",
              en: "Portosystemic shunting via left gastric vein → dilated submucosal distal esophageal varices with rupture risk.",
            },
          },
        },
      },
      {
        fa: "ورید آزیگوس (مسیر شانت پورتوسیستمیک)",
        en: "Azygos Vein (Portosystemic Shunt)",
        male: ["azygos_vein"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          3: {
            kind: "dilation",
            severity: 0.78,
            scaleMultiplier: 1.24,
            mechanism: {
              fa: "اتساع جبرانی ورید آزیگوس (+۲۴٪) برای تخلیه خون واریس‌های مری به ورید اجوف فوقانی.",
              en: "Compensatory azygos vein dilation (+24%) shunting esophageal variceal blood into the superior vena cava.",
            },
          },
        },
      },
      {
        fa: "معده (گاستروپاتی هیپرتانسیو پورت)",
        en: "Stomach (Portal Hypertensive Gastropathy)",
        male: ["stomach"],
        female: [],
        role: "secondary_hemodynamic",
        byStage: {
          2: {
            kind: "congestion",
            severity: 0.4,
            scaleMultiplier: 1.03,
            surfacePattern: "edematous",
            mechanism: {
              fa: "احتقان خفیف و ادم مخاط معده در پی افزایش فشار وریدی معدی.",
              en: "Mild gastric mucosal congestion and submucosal edema from rising portal venous pressure.",
            },
          },
          3: {
            kind: "congestion",
            severity: 0.72,
            scaleMultiplier: 1.06,
            surfacePattern: "edematous",
            mechanism: {
              fa: "گاستروپاتی هیپرتانسیو پورت: ادم و پرخونی منتشر مخاط معده با خطر خونریزی مزمن گوارشی.",
              en: "Portal hypertensive gastropathy: diffuse mucosal edema and congestion causing chronic GI ooze.",
            },
          },
        },
      },
      {
        fa: "کلیه‌ها (سندرم هپاتورنال)",
        en: "Kidneys (Hepatorenal Syndrome)",
        male: ["kidney_l", "kidney_r"],
        female: ["fibrous_capsule_of_kidney_l", "fibrous_capsule_of_kidney_r"],
        role: "systemic",
        byStage: {
          3: {
            kind: "ischemia",
            severity: 0.7,
            scaleMultiplier: 0.96,
            mechanism: {
              fa: "گشادی شدید عروق اسپلانکنیک ← افت حجم مؤثر شریانی و انقباض شدید عروق قشر کلیه (سندرم هپاتورنال).",
              en: "Splanchnic arterial vasodilation → effective arterial hypovolemia and severe renal cortical vasoconstriction (HRS).",
            },
          },
        },
      },
    ],
    linkedMicroAnatomy: "hepatic_lobule",
    aliases: ["سیروز", "فیبروز کبد", "نارسایی کبد", "کبد چرب", "cirrhosis", "liver fibrosis", "portal hypertension", "اسپلنومگالی"],
    source: "Harrison's 21st Ed, Ch 339 / Robbins & Cotran 10th Ed, Ch 18",
    sites: [
      {
        fa: "کبد",
        en: "Liver",
        male: ["liver", "posterior_segment_of_liver_i"],
        female: ["bare_area_of_liver", "diaphragmatic_surface_of_liver"],
      },
      {
        fa: "ورید پورت کبدی",
        en: "Hepatic portal vein",
        male: ["hepatic_portal_vein"],
        female: ["hepatic_portal_vein", "right_branch_of_hepatic_portal_vein", "left_branch_of_hepatic_portal_vein"],
      },
      {
        fa: "طحال",
        en: "Spleen",
        male: ["spleen"],
        female: ["diaphragmatic_surface_of_spleen", "hilum_of_spleen"],
      },
      {
        fa: "مری و ورید آزیگوس",
        en: "Esophagus & Azygos vein",
        male: ["oesophagus", "azygos_vein"],
        female: [],
      },
      {
        fa: "معده و کلیه‌ها (مراحل پیشرفته)",
        en: "Stomach & Kidneys (advanced)",
        male: ["stomach", "kidney_l", "kidney_r"],
        female: ["fibrous_capsule_of_kidney_l", "fibrous_capsule_of_kidney_r"],
      },
    ],
  },
  {
    id: "gallstones",
    category: "digestive",
    name: { fa: "سنگ کیسهٔ صفرا", en: "Gallstones (Cholelithiasis & Acute Cholecystitis)" },
    summary: {
      fa: "تشکیل سنگ‌های کلسترولی یا پیگمانته در مجاری صفراوی و کیسه صفرا به دلیل فوق‌اشباع بودن صفرا و هیپوموتیلیتی کیسه صفرا.",
      en: "Formation of crystalline cholesterol or pigmented calculi in the gallbladder, causing cystic duct impaction and acute inflammation.",
    },
    effect: {
      fa: "کولیک صفراوی شدید، انسداد مجرای سیستیک، التهاب چرکی کیسه صفرا، زردی انسدادی و احتمال پانکراتیت صفراوی.",
      en: "Severe biliary colic, cystic duct blockage, chemical and bacterial cholecystitis, and obstructive jaundice.",
    },
    symptoms: {
      fa: ["درد حمله‌ای ربع فوقانی راست (RUQ) پس از غذای چرب", "انتشار به شانه و کتف راست", "تهوع و نفخ"],
      en: ["Postprandial episodic RUQ pain after fatty meals", "Radiation to right shoulder/scapula", "Nausea"],
    },
    regionalEffects: {
      fa: "انسداد موقت گردن کیسه صفرا و مجرای صفراوی در مثلث کالوت ← کولیک صفراوی.",
      en: "Impaction at gallbladder neck / cystic duct within Calot's triangle → biliary colic.",
    },
    diagnosticCriteria: {
      fa: "سونوگرافی شکم: کانون‌های اکوژن متحرک با سایه آکوستیک خلفی (Posterior Acoustic Shadowing).",
      en: "RUQ Ultrasound: mobile echogenic foci with posterior acoustic shadowing.",
    },
    pathologyVisual: { kind: "stone", severity: 0.78 },
    linkedSurgicalSpaceId: "calots_triangle",
    aliases: ["کیسه صفرا", "سنگ صفرا", "کله‌سیستیت", "یرقان", "gallbladder", "cholecystitis", "gallstones"],
    source: "Robbins & Cotran 10th Ed, Ch 18",
    sites: [
      {
        fa: "کیسهٔ صفرا",
        en: "Gallbladder",
        male: ["gallbladder"],
        female: ["gallbladder"],
      },
    ],
  },
  {
    id: "pancreatitis",
    category: "digestive",
    name: { fa: "پانکراتیت حاد و مزمن", en: "Pancreatitis" },
    summary: {
      fa: "خودتخریبی ناشی از فعال‌سازی نابجای آنزیم‌های گوارشی (تریپسینوژن به تریپسین) در داخل بافت پارانشیم لوزالمعده ناشی از الکل یا سنگ صفرا.",
      en: "Autodigestion of pancreatic parenchyma due to premature intrapancreatic activation of proenzymes into destructive trypsin.",
    },
    effect: {
      fa: "نکروز چربی آنزیمی، خونریزی شدید داخل نسجی، درد شدید کمربندی اپی‌گاستر با انتشار به پشت و خطر سندروم پاسخ التهابی فراگیر (SIRS).",
      en: "Enzymatic fat necrosis, interstitial hemorrhage, severe belt-like epigastric pain radiating to back, and shock.",
    },
    symptoms: {
      fa: ["درد شدید و مداوم اپی‌گاستر با انتشار کمربندی به پشت", "بهبود نسبی با خم‌شدن به جلو", "تهوع و استفراغ شدید"],
      en: ["Severe epigastric pain radiating to the back", "Partially relieved by leaning forward", "Persistent vomiting"],
    },
    regionalEffects: {
      fa: "نشت آنزیم‌های لوزالمعده به فضای خلف صفاق ← خونریزی پری‌آمبیلیکال (Cullen) یا پهلو (Grey-Turner) و افیوژن پلور چپ.",
      en: "Retroperitoneal enzyme autodigestion → Cullen's / Grey-Turner's ecchymosis & left pleural effusion.",
    },
    diagnosticCriteria: {
      fa: "معیارهای آتلانتا (۲ از ۳): ۱) درد تیپیک اپی‌گاستر، ۲) آمیلاز/لیپاز سرم ≥۳ برابر نرمال، ۳) یافته‌های تصویربرداری CT/US.",
      en: "Revised Atlanta Criteria (2 of 3): typical epigastric pain, lipase/amylase ≥3× ULN, characteristic CT/US findings.",
    },
    redFlags: {
      fa: "نارسایی ارگان پایدار (>۴۸ ساعت)، هموکانسنتراسیون شدید یا نکروز عفونی پانکراس ← احیای مایعات تهاجمی و ICU.",
      en: "Persistent organ failure (>48h), hemoconcentration, or infected necrosis → aggressive IV hydration & ICU.",
    },
    pathologyVisual: { kind: "inflammation", severity: 0.9 },
    aliases: ["پانکراتیت", "التهاب لوزالمعده", "لوزالمعده", "pancreas", "pancreatitis"],
    source: "Robbins & Cotran 10th Ed, Ch 19 / Cecil Ch 133",
    sites: [
      {
        fa: "لوزالمعده (پانکراس)",
        en: "Pancreas",
        male: ["pancreas"],
        female: ["head_of_pancreas", "body_of_pancreas", "tail_of_pancreas"],
      },
    ],
  },
  {
    id: "gastric-ulcer",
    category: "digestive",
    name: { fa: "بیماری زخم پپتیک معده و دوازدهه", en: "Peptic Ulcer Disease (Gastric & Duodenal)" },
    summary: {
      fa: "ضایعه زخمی با نفوذ عمیق‌تر از لایه مخاطی (Muscularis Mucosae) در معده یا پیاز دوازدهه به علت عفونت با هلیکوباکتر پیلوری یا مصرف NSAIDها.",
      en: "Deep mucosal breach extending into muscularis mucosae caused by Helicobacter pylori colonization or NSAID toxicity.",
    },
    effect: {
      fa: "فرسایش عروق خونی جداری (خونریزی حاد گوارشی و ملنا)، سوءهاضمه، پرفوراسیون به حفره پریتونئال و درد سوزشی اپی‌گاستر.",
      en: "Vessel erosion causing severe upper GI bleeding, perforation into peritoneal cavity, and epigastric burning pain.",
    },
    symptoms: {
      fa: ["درد سوزشی اپی‌گاستر (زخم دوازدهه با غذا بهتر و زخم معده بدتر می‌شود)", "سیری زودرس و نفخ", "در خونریزی: مدفوع قیری (ملنا)"],
      en: ["Burning epigastric pain (duodenal relieved by food; gastric worsened)", "Early satiety", "Melena or coffee-ground emesis"],
    },
    regionalEffects: {
      fa: "نفوذ زخم خلفی دوازدهه ← فرسایش شریان گاسترودئودنال (خونریزی شدید) یا سوراخ‌شدن به حفره صفاقی.",
      en: "Posterior duodenal ulcer erosion → gastroduodenal artery hemorrhage or free intraperitoneal perforation.",
    },
    diagnosticCriteria: {
      fa: "آندوسکوپی فوقانی (EGD) همراه با بیوپسی معده برای رد بدخیمی و تست H. pylori (آنتی‌ژن مدفوع / تست تنفسی اوره).",
      en: "Upper endoscopy (EGD) with biopsy + H. pylori testing (urea breath test / stool antigen).",
    },
    redFlags: {
      fa: "درد ناگهانی خنجری شکم + هوای آزاد زیر دیافراگم ← پرفوراسیون زخم (لاپاراتومی اورژانسی).",
      en: "Sudden board-like abdominal pain + subdiaphragmatic free air → perforated PUD (emergent surgery).",
    },
    pathologyVisual: { kind: "hemorrhage", severity: 0.78 },
    aliases: ["زخم معده", "زخم اثنی عشر", "گاستریت", "peptic ulcer", "stomach ulcer"],
    source: "Harrison's 21st Ed, Ch 325",
    sites: [
      {
        fa: "معده",
        en: "Stomach",
        male: ["stomach", "mucosa_of_stomach"],
        female: [],
      },
      {
        fa: "دوازدهه",
        en: "Duodenum",
        male: ["duodenum"],
        female: ["superior_part_of_duodenum", "descending_part_of_duodenum"],
      },
    ],
  },
  {
    id: "crohns-and-colitis",
    category: "digestive",
    name: { fa: "بیماری‌های التهابی روده (کرون و کولیت اولسراتیو)", en: "Inflammatory Bowel Disease (Crohn's & Ulcerative Colitis)" },
    summary: {
      fa: "بیماری مزمن و عودکننده ناشی از پاسخ ایمنی نابجا به میکروبیوتای روده در افراد مستعد ژنتیکی، با درگیری پیوسته کولون یا ضایعات ناپیوسته روده باریک.",
      en: "Chronic relapsing immune-mediated disorder of the intestinal tract with mucosal friability, ulcers, and transmural fissures.",
    },
    effect: {
      fa: "اسهال خونی مزمن، فیستول، انسداد لومن روده به دلیل استریکچر، زخم‌های مخاطی و افزایش خطر آدنوکارسینوم روده بزرگ.",
      en: "Bloody diarrhea, intestinal fistulas, strictures causing bowel obstruction, and elevated risk of colorectal neoplasia.",
    },
    symptoms: {
      fa: ["اسهال مزمن (اغلب خونی در کولیت اولسراتیو)", "درد کرامپی شکم", "کاهش وزن و تب", "تظاهرات خارج روده‌ای (آرتریت، یووئیت)"],
      en: ["Chronic diarrhea (bloody in UC)", "Cramping abdominal pain", "Weight loss & fever", "Extraintestinal signs (arthritis, uveitis)"],
    },
    regionalEffects: {
      fa: "درگیری ناپیوسته تمام‌جدار (Skip lesions) در کرون یا درگیری پیوسته مخاطی کولون از رکتوم به سمت بالا در کولیت.",
      en: "Transmural skip lesions (Crohn's) vs continuous mucosal inflammation ascending from rectum (UC).",
    },
    diagnosticCriteria: {
      fa: "ایلئوکولونوسکوپی + بیوپسی (گرانولوم غیرکازئوز در کرون؛ آبسه‌های کریپت و مخاط شکننده در کولیت) + کالپروتکتین مدفوع.",
      en: "Ileocolonoscopy + biopsy (noncaseating granulomas in Crohn's; crypt abscesses in UC) + fecal calprotectin.",
    },
    redFlags: {
      fa: "اتساع سمی کولون (Toxic Megacolon: قطر کولون عرضی >۶ cm + تب و تاکی‌کاردی) ← خطر پارگی فوری.",
      en: "Toxic megacolon (transverse colon >6 cm + systemic toxicity) → emergent surgical evaluation.",
    },
    pathologyVisual: { kind: "inflammation", severity: 0.8 },
    aliases: ["کرون", "کولیت", "التهاب روده", "آی بی دی", "ibd", "crohn", "colitis"],
    source: "Robbins & Cotran 10th Ed, Ch 17",
    sites: [
      {
        fa: "روده بزرگ (کولون)",
        en: "Colon & Rectum",
        male: ["ascending_colon", "descending_colon", "sigmoid_colon", "transverse_colon"],
        female: ["ascending_colon", "descending_colon", "sigmoid_colon", "transverse_colon", "rectum"],
      },
      {
        fa: "روده باریک (ژژنوم)",
        en: "Small intestine",
        male: ["jejunum"],
        female: ["terminal_ileum", "ileum"],
      },
    ],
  },

  // ==========================================
  // RENAL & URINARY (کلیه و مجاری ادراری)
  // ==========================================
  {
    id: "kidney-stones",
    category: "renal",
    name: { fa: "سنگ کلیه و کولیک رنال (نفرولیتیاز)", en: "Nephrolithiasis & Renal Colic" },
    summary: {
      fa: "تشکیل کریستال‌های کلسیم اگزالات، اسید اوریک یا استروویت در سیستم کالیس‌ها و لگنچه کلیه در اثر اشباع یون‌های ادراری.",
      en: "Supersaturation and precipitation of urinary salts (calcium oxalate, uric acid, struvite) in the renal pelvicalyceal system.",
    },
    effect: {
      fa: "انسداد حاد حالب، هیدرونفروز، آسیب حاد ایسکمیک گلومرولار و درد فوق‌العاده شدید کرامپی پهلو با انتشار به کشاله ران.",
      en: "Ureteral obstruction, acute hydronephrosis, increased intraluminal pressure, and excruciating flank colic radiating to groin.",
    },
    symptoms: {
      fa: ["درد شدید و موجی (کولیکی) پهلو با انتشار به کشاله ران و ناحیه تناسلی", "خون در ادرار (هماچوری)", "تهوع و بی‌قراری (بیمار نمی‌تواند ثابت دراز بکشد)"],
      en: ["Severe colicky flank pain radiating to groin", "Gross or microscopic hematuria", "Nausea & writhing restlessness"],
    },
    regionalEffects: {
      fa: "گیر افتادن سنگ در تنگی‌های آناتومیک حالب (UPJ، تقاطع عروق ایلیاک، UVJ) ← هیدرونفروز کلیه درگیر.",
      en: "Impaction at ureteral constrictions (UPJ, iliac brim, UVJ) → acute hydronephrosis & referred T11–L2 pain.",
    },
    diagnosticCriteria: {
      fa: "CT اسکن بدون کنتراست شکم و لگن (استاندارد طلایی، حساسیت >۹۵٪) + آزمایش ادرار (هماچوری).",
      en: "Non-contrast CT Abdomen/Pelvis (gold standard) + Urinalysis showing hematuria.",
    },
    redFlags: {
      fa: "سنگ انسدادی همراه با تب و لرز (پیلونفریت انسدادی / یوروسپسیس) ← نفروستومی یا استنت دبل-جی اورژانسی.",
      en: "Obstructing stone + fever/chills (obstructive pyelonephritis) → emergent ureteral stent or nephrostomy.",
    },
    pathologyVisual: { kind: "stone", severity: 0.86 },
    linkedMicroAnatomy: "nephron",
    aliases: ["سنگ کلیه", "درد پهلو", "کولیک کلیه", "نفرولیتیاز", "renal stones", "kidney stones", "calculi"],
    source: "Harrison's 21st Ed, Ch 319 / Cecil Ch 121",
    sites: [
      {
        fa: "کلیه چپ",
        en: "Left kidney",
        male: ["kidney_l"],
        female: ["fibrous_capsule_of_kidney_l", "hilum_of_kidney_l"],
      },
      {
        fa: "کلیه راست",
        en: "Right kidney",
        male: ["kidney_r"],
        female: ["fibrous_capsule_of_kidney_r", "hilum_of_kidney_r"],
      },
      {
        fa: "حالب‌ها",
        en: "Ureters",
        male: ["ureter_l", "ureter_r"],
        female: ["ureter_l", "ureter_r"],
      },
      {
        fa: "مثانه",
        en: "Urinary bladder",
        male: ["urinary_bladder"],
        female: ["trigone_of_bladder"],
      },
    ],
  },
  {
    id: "chronic-kidney-disease",
    category: "renal",
    name: { fa: "نارسایی مزمن کلیه (CKD)", en: "Chronic Kidney Disease & Glomerulosclerosis" },
    summary: {
      fa: "از دست رفتن پیش‌رونده و برگشت‌ناپذیر نفرون‌های عملکردی کلیه با اسکلروز گلومرولار و فیبروز بینابینی در زمینه دیابت یا فشار خون بالا.",
      en: "Irreversible decline in glomerular filtration rate (GFR) with diffuse glomerulosclerosis and interstitial fibrosis.",
    },
    effect: {
      fa: "احتباس سموم اورمیک، اسیدوز متابولیک، آنمی ناشی از کمبود اریتروپویتین، فشار خون بالا و نیاز به دیالیز یا پیوند کلیه.",
      en: "Uremic toxicity, fluid overload, severe metabolic acidosis, normocytic anemia, and end-stage renal disease.",
    },
    symptoms: {
      fa: ["خستگی و ضعف (آنمی)", "ادم اندام‌ها و پف اطراف چشم", "خارش پوست و بی‌اشتهایی (اورمی)", "شب‌ادراری یا کاهش حجم ادرار"],
      en: ["Fatigue (anemia)", "Peripheral & periorbital edema", "Pruritus & uremic anorexia", "Nocturia or oliguria"],
    },
    regionalEffects: {
      fa: "اسکلروز گلومرولی دوطرفه ← فعال‌سازی محور رنین-آنژیوتانسین (فشار خون مقاوم) و استئودیستروفی کلیوی.",
      en: "Bilateral glomerulosclerosis → RAAS-driven hypertension, secondary hyperparathyroidism & volume overload.",
    },
    diagnosticCriteria: {
      fa: "کاهش پایدار eGFR < ۶۰ mL/min/1.73m² یا آلبومینوری (ACR ≥۳۰ mg/g) به مدت بیش از ۳ ماه (KDIGO).",
      en: "eGFR <60 mL/min/1.73m² or albuminuria (ACR ≥30 mg/g) persisting ≥3 months (KDIGO).",
    },
    redFlags: {
      fa: "نشانه‌های دیالیز اورژانسی (AEIOU): اسیدوز مقاوم، هایپرکالمی (>۶.۵)، ادم ریه مقاوم، پریکاردیت یا آنسفالوپاتی اورمیک.",
      en: "Emergent dialysis (AEIOU): refractory acidosis, hyperkalemia, fluid overload, uremic pericarditis/encephalopathy.",
    },
    pathologyVisual: { kind: "fibrosis", severity: 0.82 },
    linkedMicroAnatomy: "nephron",
    aliases: ["نارسایی کلیه", "دیالیز", "اورمی", "کلیه", "ckd", "renal failure"],
    source: "Harrison's 21st Ed, Ch 312",
    sites: [
      {
        fa: "کلیه‌ها (قشر و پارانشیم)",
        en: "Renal cortex & parenchyma",
        male: ["kidney_l", "kidney_r"],
        female: ["renal_cortex_l", "renal_cortex_r"],
      },
    ],
  },

  // ==========================================
  // NEUROLOGICAL & CNS (مغز و دستگاه عصبی)
  // ==========================================
  {
    id: "ischemic-stroke",
    category: "nervous",
    name: { fa: "سکته مغزی ایسکمیک (CVA)", en: "Acute Ischemic Stroke" },
    summary: {
      fa: "نقص ناگهانی جریان خون موضعی مغز ناشی از ترومبوز در جا یا آمبولی در شریان‌های اصلی مغزی (به‌ویژه MCA)، منتهی به نکروز دلمه‌ای (Liquefactive necrosis).",
      en: "Sudden focal vascular occlusion causing cerebral ischemia and liquefactive parenchymal necrosis.",
    },
    effect: {
      fa: "فلج نیمه بدن (همی‌پلژی)، از دست رفتن توانایی تکلم (آفازی)، کوری نیمه میدان دید و آسیب‌های ماندگار عصبی حرکتی.",
      en: "Contralateral hemiplegia, acute aphasia, visual field defects, and persistent neurological disability.",
    },
    clinicalSigns: {
      fa: "افتادگی یک‌طرفه صورت، ضعف شدید بازو و اختلال ناگهانی تکلم (معیار FAST).",
      en: "Facial droop, unilateral arm drift, slurred speech (FAST criteria).",
    },
    symptoms: {
      fa: ["ضعف یا بی‌حسی ناگهانی یک سمت صورت و بدن", "اختلال ناگهانی تکلم یا درک کلام (آفازی)", "تاری دید یا نیمه‌کوری"],
      en: ["Sudden unilateral face/arm/leg weakness", "Sudden dysarthria or aphasia", "Acute visual field loss"],
    },
    regionalEffects: {
      fa: "انسداد شریان مغزی میانی (MCA) ← ضعف اندام فوقانی و صورت طرف مقابل؛ انسداد ACA ← ضعف بیشتر اندام تحتانی مقابل.",
      en: "MCA occlusion → contralateral face/arm weakness & aphasia; ACA occlusion → contralateral leg weakness.",
    },
    diagnosticCriteria: {
      fa: "CT اسکن مغز بدون کنتراست فوری برای رد خونریزی + امتیاز NIHSS؛ ترومبولیز با tPA زیر ۴.۵ ساعت.",
      en: "Immediate non-contrast Head CT to rule out hemorrhage + NIHSS; IV alteplase/tenecteplase <4.5h.",
    },
    redFlags: {
      fa: "زمان = مغز (Time is Brain): انسداد رگ بزرگ (LVO) قابل ترومبکتومی مکانیکی تا ۲۴ ساعت در بیماران منتخب.",
      en: "Large vessel occlusion (LVO) → urgent mechanical thrombectomy evaluation.",
    },
    pathologyVisual: { kind: "ischemia", severity: 0.94 },
    aliases: ["سکته مغزی", "فلج", "ایسکمی مغز", "stroke", "cva", "infarction"],
    source: "Harrison's 21st Ed, Ch 419 / Robbins Ch 28",
    sites: [
      {
        fa: "شریان مغزی میانی (MCA)",
        en: "Middle cerebral artery",
        male: ["middle_cerebral_artery_m1_segment_l"],
        female: [],
      },
      {
        fa: "شریان‌های مغزی قدامی",
        en: "Anterior cerebral arteries",
        male: ["anterior_cerebral_artery_l", "anterior_cerebral_artery_r"],
        female: [],
      },
      {
        fa: "جسم پینه‌ای و کورتکس",
        en: "Corpus callosum & cerebrum",
        male: ["corpus_callosum"],
        female: [],
      },
    ],
  },
  {
    id: "alzheimers-disease",
    category: "nervous",
    name: { fa: "بیماری آلزایمر و دمانس", en: "Alzheimer's Disease" },
    summary: {
      fa: "شایع‌ترین بیماری دژنراتیو مغز با تجمع پلاک‌های خارج سلولی آمیلوئید بتا و کلافه‌های نوروفیبریلاری پروتئین تائو در هیپوکامپ و کورتکس.",
      en: "Neurodegenerative disorder characterized by extracellular amyloid-beta plaques and hyperphosphorylated tau neurofibrillary tangles.",
    },
    effect: {
      fa: "آتروفی پیش‌رونده هیپوکامپ، از دست دادن شدید حافظه کوتاه‌مدت، زوال عملکردهای عالی شناختی و ناتوانی در خودفرمانی.",
      en: "Profound hippocampal atrophy, loss of recent episodic memory, spatial disorientation, and severe cognitive decline.",
    },
    symptoms: {
      fa: ["فراموشی رویدادهای اخیر (حافظه کوتاه‌مدت)", "گم‌کردن مسیرهای آشنا", "اختلال در برنامه‌ریزی و نام‌گذاری اشیاء"],
      en: ["Progressive short-term episodic memory loss", "Visuospatial disorientation", "Executive dysfunction & anomia"],
    },
    regionalEffects: {
      fa: "آتروفی دوطرفه هیپوکامپ و لوب تمپورال میانی ← گسترش به کورتکس ارتباطی فرونتال و پاریتال.",
      en: "Bilateral hippocampal & medial temporal atrophy → progressive neocortical atrophy.",
    },
    diagnosticCriteria: {
      fa: "آزمون شناختی MMSE / MoCA + MRI مغز (آتروفی هیپوکامپ) و رد علل قابل برگشت دمانس (کمبود B12، تیروئید).",
      en: "MMSE/MoCA cognitive testing + Brain MRI (hippocampal atrophy) & ruling out reversible causes.",
    },
    pathologyVisual: { kind: "demyelination", severity: 0.72 },
    aliases: ["آلزایمر", "دمانس", "زوال عقل", "فراموشی", "alzheimer", "dementia"],
    source: "Robbins & Cotran 10th Ed, Ch 28",
    sites: [
      {
        fa: "هیپوکامپ (چپ و راست)",
        en: "Hippocampus",
        male: ["hippocampus_l", "hippocampus_r"],
        female: [],
      },
    ],
  },
  {
    id: "parkinsons-disease",
    category: "nervous",
    name: { fa: "بیماری پارکینسون", en: "Parkinson's Disease" },
    summary: {
      fa: "تخریب انتخابی نورون‌های دوپامینرژیک در ماده سیاه (Substantia Nigra) در ساقه مغز و حضور اجسام لویی (Lewy Bodies حاوی آلفا-سینوکلئین).",
      en: "Selective degeneration of dopaminergic neurons in substantia nigra pars compacta with alpha-synuclein Lewy body inclusions.",
    },
    effect: {
      fa: "ترومور در حالت استراحت (Resting Tremor)، کندی حرکات (Bradykinesia)، سفتی عضلانی چرخدنده‌ای (Rigidity) و اختلال در تعادل و قامت.",
      en: "Pill-rolling resting tremor, profound bradykinesia, cogwheel rigidity, and postural instability.",
    },
    symptoms: {
      fa: ["لرزش یک‌طرفه دست در استراحت (شمردن سکه)", "کندی شروع حرکت و قدم‌های کوتاه کشیده", "چهره بی‌حالت و دست‌خط ریز (میکروگرافیا)"],
      en: ["Unilateral pill-rolling resting tremor", "Bradykinesia & shuffling gait", "Hypomimia & micrographia"],
    },
    regionalEffects: {
      fa: "تحلیل جسم سیاه در مغز میانی ← کاهش دوپامین در استریاتوم ← اختلال مسیر حرکتی عقده‌های قاعده‌ای.",
      en: "Midbrain substantia nigra degeneration → striatal dopamine depletion → extrapyramidal motor dysfunction.",
    },
    diagnosticCriteria: {
      fa: "معیارهای بالینی MDS: برادیکینزی اجباری + حداقل یکی از ترمور استراحتی یا سفتی چرخدنده‌ای + پاسخ مثبت به لوودوپا.",
      en: "MDS Clinical Criteria: Bradykinesia + resting tremor or cogwheel rigidity + clear levodopa response.",
    },
    pathologyVisual: { kind: "demyelination", severity: 0.76 },
    aliases: ["پارکینسون", "لرزش دست", "دوپامین", "ماده سیاه", "parkinson", "tremor"],
    source: "Harrison's 21st Ed, Ch 427",
    sites: [
      {
        fa: "مغز میانی و ساقه مغز",
        en: "Midbrain & Brainstem",
        male: ["midbrain_l", "midbrain_r", "base_of_peduncle_l", "base_of_peduncle_r"],
        female: [],
      },
    ],
  },

  // ==========================================
  // ENDOCRINE (غدد درون‌ریز)
  // ==========================================
  {
    id: "hashimotos-thyroiditis",
    category: "endocrine",
    name: { fa: "تیروئیدیت هاشیموتو و کم‌کاری تیروئید", en: "Hashimoto's Thyroiditis & Hypothyroidism" },
    summary: {
      fa: "بیماری خودایمنی با آنتی‌بادی علیه تیروپراکسیداز (TPO) و تیروگلوبولین که منجر به ارتشاح وسیع لنفوسیت‌ها و تخریب فولیکول‌های تیروئید می‌شود.",
      en: "Autoimmune destruction of thyroid follicular cells driven by anti-TPO and anti-thyroglobulin antibodies with germinal center formation.",
    },
    effect: {
      fa: "کاهش سطح هورمون‌های تیروئیدی (T3/T4)، کاهش متابولیسم پایه، خستگی مزمن، عدم تحمل سرما، افزایش وزن، یبوست و گواتر بدون درد.",
      en: "Hypometabolic state, weight gain, extreme cold intolerance, lethargy, bradycardia, and non-toxic goiter.",
    },
    symptoms: {
      fa: ["خستگی و خواب‌آلودگی", "عدم تحمل سرما", "افزایش وزن، یبوست و خشکی پوست", "تورم بدون درد جلوی گردن (گواتر)"],
      en: ["Fatigue & lethargy", "Cold intolerance", "Weight gain, constipation & dry skin", "Painless goiter"],
    },
    regionalEffects: {
      fa: "ارتشاح لنفوسیتی در تیروئید ← کاهش متابولیسم سیستمیک، برادیکاردی و تأخیر فاز برگشت رفلکس‌های وتری.",
      en: "Lymphocytic thyroid destruction → systemic hypometabolism, bradycardia & delayed DTR relaxation.",
    },
    diagnosticCriteria: {
      fa: "افزایش TSH سرم + کاهش Free T4 + مثبت‌بودن آنتی‌بادی Anti-TPO.",
      en: "Elevated serum TSH + low Free T4 + positive Anti-TPO antibodies.",
    },
    redFlags: {
      fa: "کمای میگزدم (Myxedema Coma): هیپوترمی، برادیکاردی شدید، هیپوناترمی و افت هوشیاری ← لووتیروکسین IV + هیدروکورتیزون.",
      en: "Myxedema coma (hypothermia, bradycardia, coma) → IV levothyroxine + hydrocortisone.",
    },
    pathologyVisual: { kind: "inflammation", severity: 0.72, rhythmId: "sinus_bradycardia" },
    aliases: ["تیروئید", "کم کاری تیروئید", "هاشیموتو", "گواتر", "thyroid", "hypothyroidism", "hashimoto"],
    source: "Robbins & Cotran 10th Ed, Ch 24 / Harrison's Ch 383",
    sites: [
      {
        fa: "غده تیروئید",
        en: "Thyroid gland",
        male: ["thyroid_gland"],
        female: [],
      },
    ],
  },

  // ==========================================
  // MUSCULOSKELETAL (اسکلتی - عضلانی)
  // ==========================================
  {
    id: "osteoarthritis-hip-knee",
    category: "skeletal",
    name: { fa: "آرتروز پیش‌رونده مفاصل (استئوآرتریت زانو و لگن)", en: "Osteoarthritis of Hip & Knee" },
    summary: {
      fa: "فرسایش مکانیکی و بیوشیمیایی غضروف مفصلی هیالن، تشکیل خارهای استخوانی (استئوفیت) و اسکلروز استخوان زیر غضروف در مفاصل تحمل‌کننده وزن.",
      en: "Progressive biomechanical degeneration of articular hyaline cartilage, subchondral eburnation, and osteophyte proliferation.",
    },
    effect: {
      fa: "درد مفصلی هنگام تحمل وزن و راه‌رفتن، خشکی صبحگاهی کوتاه، تغییر شکل زانو/لگن، کریپتاسیون صوتی و کاهش شدید دامنه حرکتی.",
      en: "Weight-bearing mechanical joint pain, limited range of motion, crepitus, and joint deformity.",
    },
    symptoms: {
      fa: ["درد مفصل زانو یا لگن که با فعالیت تشدید و با استراحت بهتر می‌شود", "خشکی صبحگاهی کوتاه (<۳۰ دقیقه)", "صدای ساییدگی (کرپیتوس) مفصل"],
      en: ["Activity-worsened joint pain relieved by rest", "Brief morning stiffness (<30 min)", "Joint crepitus"],
    },
    regionalEffects: {
      fa: "فرسایش غضروف مفصلی فمور و کپسول مفصل لگن/زانو ← تغییر محور مکانیکی اندام تحتانی و لنگش.",
      en: "Femoral/acetabular cartilage loss → mechanical malalignment, osteophyte formation & antalgic gait.",
    },
    diagnosticCriteria: {
      fa: "رادیوگرافی (طبقه‌بندی Kellgren-Lawrence): باریک‌شدن نامتقارن فضای مفصلی، استئوفیت، اسکلروز ساب‌کندرال و کیست استخوانی.",
      en: "Plain radiograph: asymmetric joint space narrowing, osteophytes, subchondral sclerosis & cysts.",
    },
    pathologyVisual: { kind: "fibrosis", severity: 0.75 },
    aliases: ["آرتروز", "ساییدگی مفصل", "درد زانو", "درد لگن", "استئوآرتریت", "osteoarthritis", "joint wear"],
    source: "Cecil Textbook of Medicine 27th Ed, Ch 241",
    sites: [
      {
        fa: "استخوان فمور (ران چپ و راست)",
        en: "Femur (left & right)",
        male: ["femur_l", "femur_r", "ligament_of_head_of_femur_l", "ligament_of_head_of_femur_r"],
        female: [],
      },
    ],
  },

  // ==========================================
  // REPRODUCTIVE (تناسلی زنان و مردان)
  // ==========================================
  {
    id: "benign-prostatic-hyperplasia",
    category: "reproductive",
    name: { fa: "هیپرپلازی خوش‌خیم پروستات (BPH)", en: "Benign Prostatic Hyperplasia (BPH)" },
    summary: {
      fa: "تکثیر گره‌ای استروما و بافت غددی ناحیه ترانزیشنال پروستات تحت تأثیر هورمون دی‌هیدروتستوسترون (DHT) در مردان مسن.",
      en: "Non-malignant proliferation of glandular epithelial and stromal tissues within the periurethral transition zone of the prostate.",
    },
    effect: {
      fa: "فشردگی پیشابراه پروستاتیک، تکرر ادرار شبانه (Nocturia)، کاهش فشار جهش ادرار، احتباس ادراری و مستعدسازی به عفونت‌های مثانه.",
      en: "Prostatic urethral compression, urinary hesitancy, weak stream, nocturia, and urinary retention.",
    },
    symptoms: {
      fa: ["تکرر ادرار و شب‌ادراری (نوکتوریا)", "تأخیر در شروع ادرار و جریان ضعیف", "احساس تخلیه ناقص مثانه"],
      en: ["Urinary frequency & nocturia", "Hesitancy & weak urinary stream", "Incomplete bladder emptying"],
    },
    regionalEffects: {
      fa: "بزرگی غده پروستات ← فشرده‌شدن پیشابراه پروستاتیک و هیپرتروفی جبرانی عضله دترسور مثانه.",
      en: "Prostatic enlargement → urethral obstruction & compensatory bladder detrusor hypertrophy.",
    },
    diagnosticCriteria: {
      fa: "امتیاز علائم IPSS + معاینه رکتال (پروستات بزرگ و صاف) + سونوگرافی حجم باقیمانده ادرار (PVR) و آزمایش PSA برای غربالگری.",
      en: "IPSS symptom score + DRE (smooth, symmetrically enlarged prostate) + post-void residual US.",
    },
    redFlags: {
      fa: "احتباس حاد ادراری (ناتوانی کامل در دفع + مثانه متسع دردناک) ← سونداژ فوری مثانه.",
      en: "Acute urinary retention with painful suprapubic distension → immediate bladder catheterization.",
    },
    pathologyVisual: { kind: "hypertrophy", severity: 0.78 },
    aliases: ["پروستات", "بزرگی پروستات", "بی پی اچ", "مشکل ادرار", "prostate", "bph"],
    source: "Robbins & Cotran 10th Ed, Ch 21",
    sites: [
      {
        fa: "غده پروستات",
        en: "Prostate gland",
        male: ["prostate"],
        female: [],
      },
    ],
  },
  {
    id: "ovarian-cysts-and-tumors",
    category: "reproductive",
    name: { fa: "کیست و تومورهای تخمدان", en: "Ovarian Cysts & Neoplasms" },
    summary: {
      fa: "تشکیل حفرات کیسه‌ای پر از مایع فولیکولی، لوتئال یا نئوپلاسم‌های سطحی اپیتلیال در بافت تخمدان.",
      en: "Fluid-filled functional retention cavities (follicular, luteal) or neoplastic proliferation within ovarian stroma.",
    },
    effect: {
      fa: "درد مبهم و مزمن لگنی، بی‌نظمی قاعدگی، خطر تورشن (پیچ‌خوردگی حاد تخمدان و ایسکمی انفارکتی) و پارگی ناگهانی همراه با هموپریتونئوم.",
      en: "Chronic pelvic dull ache, menstrual irregularities, high risk of acute ovarian torsion/ischemia, or rupture.",
    },
    symptoms: {
      fa: ["درد یک‌طرفه لگن یا احساس سنگینی", "بی‌نظمی قاعدگی یا دیس‌پارونی", "در تورشن: درد ناگهانی شدید همراه با تهوع و استفراغ"],
      en: ["Unilateral pelvic ache or fullness", "Menstrual irregularity or dyspareunia", "Torsion: sudden severe pain with nausea/vomiting"],
    },
    regionalEffects: {
      fa: "بزرگی کیست تخمدان ← پیچ‌خوردگی حول رباط آویزان‌کننده تخمدان ← قطع جریان وریدی و شریانی.",
      en: "Adnexal mass enlargement → twisting around infundibulopelvic ligament → vascular compromise.",
    },
    diagnosticCriteria: {
      fa: "سونوگرافی ترانس‌واژینال لگن همراه با داپلر رنگی عروق تخمدان + آزمایش β-hCG و CA-125 (در یائسگی).",
      en: "Transvaginal pelvic ultrasound with color Doppler + pregnancy test (β-hCG) & CA-125 when indicated.",
    },
    redFlags: {
      fa: "درد ناگهانی حاد لگن + کاهش جریان داپلر تخمدان ← تورشن تخمدان (لاپاراسکوپی اورژانسی برای حفظ تخمدان).",
      en: "Sudden severe adnexal pain + absent Doppler flow → Ovarian Torsion (emergent detorsion laparoscopy).",
    },
    pathologyVisual: { kind: "hypertrophy", severity: 0.78 },
    aliases: ["کیست تخمدان", "تخمدان", "پیچ خوردگی تخمدان", "تومور تخمدان", "ovary", "ovarian cyst"],
    source: "Robbins & Cotran 10th Ed, Ch 22",
    sites: [
      {
        fa: "تخمدان‌ها",
        en: "Ovaries",
        male: [],
        female: ["ovary_l", "ovary_r", "suspensory_ligament_of_ovary_l", "suspensory_ligament_of_ovary_r"],
      },
    ],
  },
  {
    id: "uterine-fibroids",
    category: "reproductive",
    name: { fa: "فیبروم رحم (لیومیوم رحمی)", en: "Uterine Leiomyoma (Fibroids)" },
    summary: {
      fa: "شایع‌ترین تومور خوش‌خیم دستگاه تناسلی زنان متشکل از سلول‌های عضله صاف میومتر با رشد وابسته به استروژن و پروژسترون.",
      en: "Benign monoclonal smooth muscle neoplasms arising within the uterine myometrium, driven by estrogen and progesterone.",
    },
    effect: {
      fa: "خونریزی‌های شدید و طولانی‌مدت قاعدگی (منوراژی)، آنمی فقر آهن، احساس فشار و سنگینی لگنی، تکرر ادرار ناشی از فشار به مثانه.",
      en: "Severe menorrhagia, secondary iron-deficiency anemia, bulk pelvic pressure symptoms, and urinary frequency.",
    },
    symptoms: {
      fa: ["خونریزی شدید و طولانی قاعدگی (منوراژی)", "احساس فشار لگنی و تکرر ادرار", "خستگی ناشی از کم‌خونی فقر آهن"],
      en: ["Heavy or prolonged menstrual bleeding", "Pelvic pressure & urinary frequency", "Fatigue from iron-deficiency anemia"],
    },
    regionalEffects: {
      fa: "توده‌های میومتر در فوندوس و جسم رحم ← تغییر شکل حفره اندومتر و فشار قدامی روی مثانه.",
      en: "Submucosal/intramural uterine masses → endometrial cavity distortion & anterior bladder compression.",
    },
    diagnosticCriteria: {
      fa: "معاینه لگنی (رحم بزرگ و نامنظم) + سونوگرافی ترانس‌واژینال یا MRI لگن (طبقه‌بندی FIGO).",
      en: "Bimanual exam + Transvaginal Ultrasound / Pelvic MRI (FIGO subclassification).",
    },
    pathologyVisual: { kind: "hypertrophy", severity: 0.74 },
    aliases: ["فیبروم", "میوم", "رحم", "خونریزی رحم", "uterus", "fibroid", "leiomyoma"],
    source: "Harrison's 21st Ed, Ch 392",
    sites: [
      {
        fa: "جسم و گردن رحم",
        en: "Uterine body & cervix",
        male: [],
        female: ["body_of_uterus", "fundus_of_uterus", "cervix_of_uterus"],
      },
    ],
  },
  {
    id: "ectopic-pregnancy",
    category: "reproductive",
    name: { fa: "حاملگی نابجا (اکتوپیک لوله‌ای)", en: "Ectopic Tubal Pregnancy" },
    summary: {
      fa: "لانه‌گزینی بلاستوسیست در محلی خارج از حفره اندومتر رحم (در ۹۵٪ موارد در آمپول یا ایسم لوله‌های فالوپ).",
      en: "Implantation of the blastocyst outside the endometrial cavity, predominantly in the ampullary segment of fallopian tubes.",
    },
    effect: {
      fa: "فرسایش جدار نازک لوله رحمی توسط تروفوبلاست، پارگی حاد، خونریزی وسیع داخل صفاقی، شوک هیپوولمیک و تهدید جانی مادر.",
      en: "Tubal rupture, catastrophic intraperitoneal hemorrhage, hypovolemic hemorrhagic shock, and high maternal mortality.",
    },
    symptoms: {
      fa: ["سه‌گانه کلاسیک: تأخیر قاعدگی (آمنوره)", "لکه‌بینی یا خونریزی واژینال", "درد یک‌طرفه تیز زیر شکم و لگن"],
      en: ["Classic triad: Amenorrhea", "Vaginal spotting/bleeding", "Unilateral lower abdominal/pelvic pain"],
    },
    regionalEffects: {
      fa: "اتساع و پارگی آمپول لوله فالوپ ← هموپریتوئن حاد، تحریک دیافراگم (درد شانه) و حساسیت حرکت سرویکس.",
      en: "Ampullary tubal rupture → hemoperitoneum, cervical motion tenderness & referred shoulder pain.",
    },
    diagnosticCriteria: {
      fa: "β-hCG سرم مثبت بدون ساک حاملگی داخل رحمی در سونوگرافی ترانس‌واژینال (بالاتر از Discriminatory Zone).",
      en: "Positive quantitative β-hCG with empty uterine cavity & adnexal mass on Transvaginal Ultrasound.",
    },
    redFlags: {
      fa: "افت فشار خون، تاکی‌کاردی، سنکوپ و شکم حاد در بیمار با β-hCG مثبت ← پارگی اکتوپیک (جراحی اورژانسی فوری).",
      en: "Hypotension, syncope & peritoneal signs with positive β-hCG → Ruptured ectopic (emergent laparoscopy/laparotomy).",
    },
    pathologyVisual: { kind: "hemorrhage", severity: 0.96 },
    aliases: ["بارداری خارج رحمی", "لوله فالوپ", "اکتوپیک", "ectopic", "fallopian"],
    source: "Robbins & Cotran 10th Ed, Ch 22",
    sites: [
      {
        fa: "لوله‌های رحمی (فالوپ)",
        en: "Uterine (Fallopian) tubes",
        male: [],
        female: [
          "ampulla_of_uterine_tube_l",
          "ampulla_of_uterine_tube_r",
          "isthmus_of_uterine_tube_l",
          "isthmus_of_uterine_tube_r",
        ],
      },
    ],
  },
  // ==========================================
  // HIGH-YIELD CLINICAL EXPANSION (Harrison's / Robbins / Schwartz / Braunwald)
  // ==========================================
  {
    id: "pulmonary-embolism",
    category: "respiratory",
    name: { fa: "آمبولی ریه و ترومبوز ورید عمقی (PE / DVT)", en: "Pulmonary Embolism & DVT" },
    summary: {
      fa: "انسداد شریان‌های ریوی توسط لخته خون مهاجرت‌کرده عمدتاً از وریدهای عمقی اندام تحتانی (فمورال و ایلیاک).",
      en: "Occlusion of pulmonary arterial branches by a thrombus originating predominantly from deep veins of the lower extremities.",
    },
    effect: {
      fa: "افزایش ناگهانی مقاومت عروق ریه، کشش حاد بطن راست (Cor Pulmonale حاد)، هیپوکسمی و نارسایی گردش خون.",
      en: "Acute pulmonary hypertension, right ventricular strain/failure, V/Q mismatch hypoxemia, and obstructive shock.",
    },
    symptoms: {
      fa: ["تنگی نفس ناگهانی", "درد قفسه سینه پلورتیک", "تاکی‌کاردی و تاکی‌پنه", "تورم و درد یک‌طرفه ساق یا ران"],
      en: ["Sudden-onset dyspnea", "Pleuritic chest pain", "Tachycardia & tachypnea", "Unilateral leg swelling & tenderness"],
    },
    regionalEffects: {
      fa: "منشأ ترومبوز در ورید فمورال/ایلیاک ← مهاجرت به تنه ریوی و شریان‌های لوب تحتانی ریه + فشار بر بطن راست.",
      en: "Femoral/iliac venous thrombus → embolization to pulmonary trunk & lobar arteries + RV overload.",
    },
    diagnosticCriteria: {
      fa: "امتیاز Wells > ۴ ← CT آنژیوگرافی ریه (CTPA) با نقص پرشدگی؛ در احتمال پایین: D-dimer.",
      en: "Wells Score >4 → CT Pulmonary Angiography (CTPA) filling defect; D-dimer rule-out if low pretest probability.",
    },
    redFlags: {
      fa: "آمبولی وسیع با افت فشار خون (<۹۰ mmHg) یا سنکوپ — نیاز به ترومبولیز فوری.",
      en: "Massive PE with hypotension (<90 mmHg) or syncope — urgent systemic thrombolysis.",
    },
    pathologyVisual: { kind: "stenosis", severity: 0.92, rhythmId: "sinus_tachycardia" },
    aliases: ["آمبولی ریه", "لخته ریه", "ترومبوز", "dvt", "pe", "pulmonary embolism", "wells"],
    source: "Harrison's 21st Ed, Ch 279 / Robbins 10th Ed, Ch 15",
    sites: [
      {
        fa: "تنه و شریان‌های ریوی",
        en: "Pulmonary trunk & arteries",
        male: ["pulmonary_trunk", "right_pulmonary_artery", "left_pulmonary_artery"],
        female: [],
      },
      {
        fa: "وریدهای عمقی فمورال و ایلیاک",
        en: "Femoral & iliac deep veins",
        male: ["femoral_vein_l", "femoral_vein_r", "common_iliac_vein_l", "common_iliac_vein_r"],
        female: ["common_iliac_vein_l", "common_iliac_vein_r"],
      },
      {
        fa: "لوب‌های تحتانی ریه",
        en: "Inferior lung lobes",
        male: ["inferior_lobe_of_right_lung", "inferior_lobe_of_left_lung"],
        female: [],
      },
    ],
  },
  {
    id: "heart-failure",
    category: "cardiovascular",
    name: { fa: "نارسایی احتقانی قلب (CHF)", en: "Congestive Heart Failure" },
    summary: {
      fa: "ناتوانی بطن‌ها در پمپاژ خون کافی برای تأمین نیاز متابولیک بافت‌ها یا پرشدگی با فشارهای نرمال.",
      en: "Inability of the heart to pump blood at a rate commensurate with tissue metabolic demands or only at elevated filling pressures.",
    },
    effect: {
      fa: "هیپرتروفی و اتساع بطنی، احتقان وریدی ریه (ادم ریه)، و احتباس مایعات سیستمیک.",
      en: "Ventricular remodeling/dilation, pulmonary venous congestion (alveolar edema), and systemic fluid overload.",
    },
    symptoms: {
      fa: ["تنگی نفس فعالیتی و ارتوپنه", "تنگی نفس حمله‌ای شبانه (PND)", "خستگی زودرس", "ادم اندام تحتانی"],
      en: ["Exertional dyspnea & orthopnea", "Paroxysmal nocturnal dyspnea (PND)", "Fatigue", "Peripheral pitting edema"],
    },
    regionalEffects: {
      fa: "افزایش فشار دهلیز چپ ← پس‌زدن خون به عروق و لوب‌های تحتانی ریه ← ادم بینابینی ریه.",
      en: "Elevated LA pressure → pulmonary venous congestion in bilateral lower lung lobes.",
    },
    diagnosticCriteria: {
      fa: "معیارهای Framingham + افزایش BNP/NT-proBNP + اکوکاردیوگرافی (HFrEF: LVEF ≤۴۰٪).",
      en: "Framingham criteria + elevated BNP/NT-proBNP + Echocardiography (HFrEF if LVEF ≤40%).",
    },
    redFlags: {
      fa: "ادم حاد ریوی با خلط کف‌آلود صورتی و هیپوکسی شدید.",
      en: "Flash pulmonary edema with pink frothy sputum and severe hypoxemia.",
    },
    pathologyVisual: { kind: "hypertrophy", severity: 0.85, rhythmId: "third_heart_sound" },
    linkedCardiacOverlay: true,
    linkedMicroAnatomy: "alveolus",
    aliases: ["نارسایی قلب", "احتقان قلب", "chf", "hfref", "heart failure", "s3"],
    source: "Braunwald's Heart Disease 12th Ed / Harrison's 21st Ed, Ch 257",
    sites: [
      {
        fa: "بطن چپ و دهلیز چپ",
        en: "Left ventricle & atrium",
        male: ["left_ventricle", "left_atrium", "right_ventricle"],
        female: [],
      },
      {
        fa: "لوب‌های تحتانی ریه (احتقان)",
        en: "Lower lung lobes (congestion)",
        male: ["inferior_lobe_of_right_lung", "inferior_lobe_of_left_lung"],
        female: [],
      },
    ],
  },
  {
    id: "aortic-stenosis",
    category: "cardiovascular",
    name: { fa: "تنگی دریچه آئورت (Aortic Stenosis)", en: "Aortic Valve Stenosis" },
    summary: {
      fa: "تنگی پیش‌رونده خروجی بطن چپ به دلیل کلسیفیکاسیون دژنراتیو یا دریچه دولتی (Bicuspid).",
      en: "Progressive narrowing of the aortic valve orifice due to age-related calcification or congenital bicuspid valve.",
    },
    effect: {
      fa: "افزایش شدید پس‌بار (Afterload)، هیپرتروفی هم‌مرکز بطن چپ و کاهش خون‌رسانی کرونری و مغزی در فعالیت.",
      en: "Severe pressure overload, concentric LV hypertrophy, and fixed cardiac output during exertion.",
    },
    symptoms: {
      fa: ["سه‌گانه کلاسیک: آنژین صدری", "سنکوپ فعالیتی", "تنگی نفس ناشی از نارسایی قلب"],
      en: ["Classic triad: Angina pectoris", "Exertional syncope", "Dyspnea on exertion"],
    },
    regionalEffects: {
      fa: "تنگی ریشه آئورت صعودی ← هیپرتروفی جبرانی دیواره بطن چپ + کاهش پرفیوژن کرونری.",
      en: "Ascending aortic outflow obstruction → concentric LV hypertrophy & coronary hypoperfusion.",
    },
    diagnosticCriteria: {
      fa: "سوفل سیستولیک کرشندو-دکرشندو در فضای دوم بین‌دنده‌ای راست با انتشار به کاروتید + اکو (AVA < ۱.۰ cm²).",
      en: "Crescendo-decrescendo systolic murmur at RUSB radiating to carotids + Echo (AVA <1.0 cm²).",
    },
    redFlags: {
      fa: "شروع سنکوپ یا نارسایی قلب — بقای متوسط بدون جراحی (SAVR/TAVR) کمتر از ۲-۳ سال.",
      en: "Onset of syncope or heart failure — urgent valve replacement (SAVR/TAVR) indicated.",
    },
    pathologyVisual: { kind: "stenosis", severity: 0.85, rhythmId: "aortic_stenosis" },
    linkedCardiacOverlay: true,
    aliases: ["تنگی آئورت", "دریچه آئورت", "سوفل آئورت", "aortic stenosis", "tavr"],
    source: "Braunwald's 12th Ed / Harrison's 21st Ed, Ch 261",
    sites: [
      {
        fa: "آئورت صعودی و بطن چپ",
        en: "Ascending aorta & left ventricle",
        male: ["ascending_aorta", "left_ventricle"],
        female: [],
      },
    ],
  },
  {
    id: "aortic-dissection",
    category: "cardiovascular",
    name: { fa: "دیسکسیون حاد آئورت", en: "Acute Aortic Dissection" },
    summary: {
      fa: "پارگی لایه انتیما آئورت و ورود خون با فشار بالا به داخل لایه مدیا که موجب ایجاد لومن کاذب و گسترش طولی می‌شود.",
      en: "Intimal tear allowing high-pressure blood to dissect between the media layers of the aorta, creating a false lumen.",
    },
    effect: {
      fa: "پارگی کشنده آئورت، تامپوناد قلبی، نارسایی حاد آئورت و ایسکمی شاخه‌های حیاتی.",
      en: "Catastrophic aortic rupture, hemopericardium/tamponade, acute aortic regurgitation, and branch vessel malperfusion.",
    },
    symptoms: {
      fa: ["درد ناگهانی و پاره‌کننده قفسه سینه با انتشار به بین دو کتف", "تعریق شدید", "اختلاف نبض و فشار خون دو دست"],
      en: ["Sudden 'tearing' chest/back pain radiating interscapularly", "Diaphoresis", "Pulse/BP differential between arms"],
    },
    regionalEffects: {
      fa: "گسترش پارگی از آئورت صعودی به آئورت توراسیک نزولی و شکمی ← تهدید شریان‌های کرونر، کاروتید و کلیوی.",
      en: "Propagation along ascending, thoracic & abdominal aorta → threatens coronary, carotid & renal branches.",
    },
    diagnosticCriteria: {
      fa: "CT آنژیوگرافی آئورت با فلپ انتیمال و دو لومن (طبقه‌بندی Stanford Type A / B).",
      en: "CT Angiography showing intimal flap & true/false lumens (Stanford Type A vs B).",
    },
    redFlags: {
      fa: "اورژانس جراحی قلب (Type A): کنترل فوری فشار خون (بتابلوکر IV قبل از وازودیلاتور) و جراحی اورژانسی.",
      en: "Type A surgical emergency: immediate IV beta-blocker (esmolol/labetalol) + emergent surgery.",
    },
    pathologyVisual: { kind: "hemorrhage", severity: 0.96, rhythmId: "sinus_tachycardia" },
    aliases: ["دیسکسیون آئورت", "پارگی آئورت", "aortic dissection", "stanford"],
    source: "Schwartz's Principles of Surgery 11th Ed / Harrison's 21st Ed, Ch 274",
    sites: [
      {
        fa: "آئورت صعودی، توراسیک و شکمی",
        en: "Ascending, thoracic & abdominal aorta",
        male: ["ascending_aorta", "thoracic_aorta", "abdominal_aorta"],
        female: ["descending_aorta_upper", "descending_aorta_lower"],
      },
    ],
  },
  {
    id: "tension-pneumothorax",
    category: "respiratory",
    name: { fa: "پنوموتوراکس فشارنده (Tension Pneumothorax)", en: "Tension Pneumothorax" },
    summary: {
      fa: "تجمع یک‌طرفه هوا در فضای پلور با مکانیسم دریچه یک‌طرفه که فشار داخل قفسه سینه را به شدت بالا می‌برد.",
      en: "One-way valve air trapping in the pleural cavity causing progressive intrathoracic pressure rise and mediastinal shift.",
    },
    effect: {
      fa: "کلاپس کامل ریه درگیر، جابجایی مدیاستن و نای به سمت مقابل، خم‌شدن وریدهای اجوف و شوک انسدادی کشنده.",
      en: "Complete ipsilateral lung collapse, contralateral tracheal/mediastinal shift, obstructed venous return, and cardiac arrest.",
    },
    symptoms: {
      fa: ["تنگی نفس شدید و ناگهانی", "درد تیز قفسه سینه", "تندنفسی و سیانوز", "اضطراب شدید"],
      en: ["Severe acute dyspnea", "Sharp ipsilateral chest pain", "Cyanosis & tachypnea", "Agitation"],
    },
    regionalEffects: {
      fa: "فشار بر فضای پلور راست ← کلاپس لوب‌های ریه و جابجایی نای (Tracheal Deviation) به سمت مقابل.",
      en: "Pleural pressure build-up → lung lobe collapse & contralateral tracheal deviation.",
    },
    diagnosticCriteria: {
      fa: "تشخیص بالینی! کاهش صداهای تنفسی یک‌طرفه + هیپررزونانس در دق + افت فشار + برجستگی وریدهای گردن (JVD).",
      en: "Clinical diagnosis (do NOT delay for CXR!): absent breath sounds + hyperresonance + hypotension + JVD.",
    },
    redFlags: {
      fa: "نیاز به دکمپرسیون سوزنی فوری (Needle Decompression) و سپس تعبیه چست‌تیوب در مثلث ایمن.",
      en: "Immediate needle thoracostomy followed by Tube Thoracostomy (Safe Triangle).",
    },
    pathologyVisual: { kind: "effusion", severity: 0.95, rhythmId: "sinus_tachycardia" },
    aliases: ["پنوموتوراکس", "هوا در ریه", "کلاپس ریه", "pneumothorax", "tension"],
    source: "ATLS 10th Ed / Schwartz's Surgery 11th Ed",
    sites: [
      {
        fa: "فضای پلور و ریه راست",
        en: "Pleura & right lung",
        male: ["pleura", "superior_lobe_of_right_lung", "inferior_lobe_of_right_lung", "trachea"],
        female: [],
      },
    ],
  },
  {
    id: "acute-meningitis",
    category: "nervous",
    name: { fa: "مننژیت حاد باکتریال", en: "Acute Bacterial Meningitis" },
    summary: {
      fa: "التهاب چرکی حاد پرده‌های مننژ (عنکبوتیه و نرم‌شامه) و فضای زیرعنکبوتیه ناشی از عفونت باکتریال.",
      en: "Acute purulent inflammation of the meninges and subarachnoid space driven by bacterial invasion.",
    },
    effect: {
      fa: "ادم مغزی، افزایش فشار داخل جمجمه (ICP)، تحریک شدید ریشه‌های نخاعی و آسیب نورون‌های قشر مغز.",
      en: "Cerebral edema, elevated intracranial pressure, meningeal/nerve root irritation, and potential herniation.",
    },
    symptoms: {
      fa: ["سردرد شدید", "تب بالا", "سفتی گردن (Nuchal Rigidity)", "ترس از نور (فتوفوبیا) و تغییر سطح هوشیاری"],
      en: ["Severe headache", "High fever", "Nuchal rigidity (neck stiffness)", "Photophobia & altered mental status"],
    },
    regionalEffects: {
      fa: "التهاب منتشر در سخت‌شامه نخاعی (Spinal Dura) و عروق مننژی ← مثبت‌شدن علائم کرنیگ و برودزینسکی.",
      en: "Diffuse meningeal & spinal dural inflammation → positive Kernig & Brudzinski signs.",
    },
    diagnosticCriteria: {
      fa: "پونکسیون کمری (LP): فشار بازشدن بالا، پلئوسیتوز PMN، پروتئین بالا و گلوکز پایین CSF.",
      en: "Lumbar Puncture: elevated opening pressure, PMN pleocytosis, high protein, low CSF glucose.",
    },
    redFlags: {
      fa: "پتشی/پورپورا، افت هوشیاری یا ادم پاپی — آنتی‌بیوتیک تجربی IV فوری + دگزامتازون.",
      en: "Petechial rash, coma, or papilledema — immediate empiric IV antibiotics + dexamethasone.",
    },
    pathologyVisual: { kind: "inflammation", severity: 0.9 },
    aliases: ["مننژیت", "التهاب مننژ", "سفتی گردن", "meningitis", "lp"],
    source: "Harrison's 21st Ed, Ch 138 / Robbins 10th Ed, Ch 28",
    sites: [
      {
        fa: "سخت‌شامه نخاعی و شریان‌های مننژی",
        en: "Spinal dura & meningeal arteries",
        male: ["spinal_dura", "middle_meningeal_artery_l", "middle_meningeal_artery_r"],
        female: [],
      },
    ],
  },
  {
    id: "subarachnoid-hemorrhage",
    category: "nervous",
    name: { fa: "خونریزی زیرعنکبوتیه (SAH)", en: "Subarachnoid Hemorrhage" },
    summary: {
      fa: "ورود ناگهانی خون شریانی به فضای زیرعنکبوتیه، در ۸۵٪ موارد ناشی از پارگی آنوریسم ساکولار (توت‌فرنگی) در حلقه ویلیس.",
      en: "Sudden arterial bleeding into the subarachnoid space, most commonly from rupture of a saccular aneurysm in the Circle of Willis.",
    },
    effect: {
      fa: "افزایش ناگهانی ICP، وازواسپاسم تأخیری شریان‌های مغزی، هیدروسفالی حاد و مرگ یا ناتوانی شدید.",
      en: "Sudden ICP spike, delayed cerebral vasospasm, acute hydrocephalus, and high mortality.",
    },
    symptoms: {
      fa: ["سردرد صاعقه‌ای (Thunderclap - بدترین سردرد عمر)", "تهوع و استفراغ جهنده", "سفتی گردن", "کاهش هوشیاری"],
      en: ["Thunderclap headache ('worst headache of life')", "Vomiting", "Neck stiffness", "Transient loss of consciousness"],
    },
    regionalEffects: {
      fa: "پارگی شریان مغزی میانی/قدامی ← تجمع خون در فضای زیرعنکبوتیه مغزی و نخاعی (CSF خون‌آلود).",
      en: "MCA/ACA aneurysm rupture → blood extravasation along cranial & spinal subarachnoid space.",
    },
    diagnosticCriteria: {
      fa: "CT اسکن مغز بدون کنتراست در ۶ ساعت اول + در صورت منفی‌بودن، LP برای زانتوکرومی.",
      en: "Non-contrast Head CT (<6h) + Lumbar Puncture for xanthochromia if CT is negative.",
    },
    redFlags: {
      fa: "ریسک خونریزی مجدد و وازواسپاسم (روز ۴-۱۴) — نیمودیپین + کویلینگ/کلیپینگ فوری.",
      en: "Rebleeding & vasospasm risk — nimodipine + urgent endovascular coiling/clipping.",
    },
    pathologyVisual: { kind: "hemorrhage", severity: 0.95 },
    aliases: ["خونریزی مغزی", "زیرعنکبوتیه", "آنوریسم مغزی", "sah", "thunderclap"],
    source: "Harrison's 21st Ed, Ch 421 / Robbins 10th Ed, Ch 28",
    sites: [
      {
        fa: "شریان‌های حلقه ویلیس و سخت‌شامه",
        en: "Circle of Willis arteries & spinal dura",
        male: ["middle_cerebral_artery_m1_segment_l", "anterior_cerebral_artery_l", "spinal_dura"],
        female: [],
      },
    ],
  },
  {
    id: "multiple-sclerosis",
    category: "nervous",
    name: { fa: "مالتیپل اسکلروزیس (MS)", en: "Multiple Sclerosis" },
    summary: {
      fa: "بیماری خودایمنی دمیلینه‌کننده مزمن در سیستم عصبی مرکزی که با پلاک‌های التهابی در ماده سفید مغز، عصب بینایی و نخاع مشخص می‌شود.",
      en: "Chronic autoimmune demyelinating disorder of the CNS marked by inflammatory plaques in optic nerves, brain, and spinal cord.",
    },
    effect: {
      fa: "تخریب غلاف میلین و آسیب آکسونی ← کندی یا انسداد هدایت ایمپالس عصبی در زمان‌ها و مکان‌های متعدد.",
      en: "Demyelination and axonal loss causing disseminated neurological deficits in space and time.",
    },
    symptoms: {
      fa: ["تاری دید یک‌طرفه و درد حرکت چشم (نوریت اپتیک)", "گزگز و بی‌حسی اندام‌ها", "ضعف عضلانی و خستگی", "آتاکسی"],
      en: ["Unilateral vision loss & painful eye movement (optic neuritis)", "Paresthesias", "Weakness & fatigue", "Ataxia"],
    },
    regionalEffects: {
      fa: "درگیری کیاسمای بینایی و شاخ‌های حسی/حرکتی نخاع ← اختلال بینایی + علائم حسی-حرکتی اندام‌ها (علامت لرمیت).",
      en: "Optic chiasm & spinal cord tract plaques → visual impairment + Lhermitte's phenomenon & motor deficits.",
    },
    diagnosticCriteria: {
      fa: "معیارهای McDonald: انتشار در مکان و زمان در MRI با کنتراست + باندهای الیگوکلونال در CSF.",
      en: "McDonald Criteria: Dissemination in space & time on MRI + CSF oligoclonal IgG bands.",
    },
    pathologyVisual: { kind: "demyelination", severity: 0.78 },
    aliases: ["ام اس", "دمیلینه", "نوریت اپتیک", "ms", "multiple sclerosis"],
    source: "Harrison's 21st Ed, Ch 436 / Robbins 10th Ed, Ch 28",
    sites: [
      {
        fa: "کیاسمای بینایی و نخاع",
        en: "Optic chiasm & spinal cord",
        male: ["optic_chiasm_l", "optic_chiasm_r", "anterior_horn_of_spinal_cord", "posterior_horn_of_spinal_cord"],
        female: [],
      },
    ],
  },
  {
    id: "bells-palsy",
    category: "nervous",
    name: { fa: "فلج بل (فلج محیطی عصب هفتم)", en: "Bell's Palsy (CN VII)" },
    summary: {
      fa: "التهاب حاد و ادم عصب زوج هفتم مغزی (عصب فاسیال) در داخل کانال استخوانی تمپورال که سبب فلج یک‌طرفه عضلات صورت می‌شود.",
      en: "Acute idiopathic inflammation and compression of Cranial Nerve VII (facial nerve) causing unilateral LMN facial paralysis.",
    },
    effect: {
      fa: "از بین رفتن چین پیشانی، ناتوانی در بستن چشم، افتادگی گوشه لب و اختلال چشایی دو سوم قدامی زبان.",
      en: "Loss of forehead wrinkling, lagophthalmos (inability to close eye), mouth droop, and hyperacusis/ageusia.",
    },
    symptoms: {
      fa: ["افتادگی ناگهانی یک سمت صورت", "ناتوانی در بستن پلک و اشک‌ریزش", "کاهش حس چشایی", "درد پشت گوش"],
      en: ["Sudden unilateral facial droop", "Inability to close eyelid", "Altered taste", "Postauricular pain"],
    },
    regionalEffects: {
      fa: "آسیب هسته/تنه عصب VII محیطی ← درگیری هم‌زمان نیمه فوقانی و تحتانی صورت (برخلاف سکته مغزی!).",
      en: "LMN Facial Nerve VII lesion → affects BOTH upper (forehead) and lower ipsilateral face.",
    },
    diagnosticCriteria: {
      fa: "تشخیص بالینی با رد علائم مرکزی (عدم حفظ چین پیشانی) و بررسی وجود وزیکول در گوش (سندرم رمزی هانت).",
      en: "Clinical diagnosis: upper + lower facial weakness; rule out Ramsay Hunt zoster vesicles.",
    },
    pathologyVisual: { kind: "inflammation", severity: 0.72 },
    aliases: ["فلج بل", "فلج صورت", "عصب فاسیال", "bells palsy", "cn7", "facial nerve"],
    source: "Harrison's 21st Ed, Ch 433",
    sites: [
      {
        fa: "عصب فاسیال (زوج VII)",
        en: "Facial nerve (CN VII)",
        male: ["facial_nerve_vii_l", "facial_nerve_vii_r"],
        female: [],
      },
    ],
  },
  {
    id: "lumbar-disc-herniation",
    category: "skeletal",
    name: { fa: "فتق دیسک بین‌مهره‌ای کمر و سیاتیک", en: "Lumbar Disc Herniation & Sciatica" },
    summary: {
      fa: "فتق نوکلئوس پولپوزوس از طریق پارگی آنولوس فیبروزوس (عمدتاً در L4-L5 و L5-S1) و فشار بر ریشه‌های عصبی نخاعی.",
      en: "Posterior/posterolateral protrusion of the nucleus pulposus (most commonly L4–L5 or L5–S1) compressing adjacent nerve roots.",
    },
    effect: {
      fa: "رادیکولوپاتی کمری، التهاب عصب سیاتیک، ضعف عضلانی درماتومی و در موارد شدید سندرم دم اسب (Cauda Equina).",
      en: "Lumbar radiculopathy, sciatic pain, myotomal weakness, and in massive central herniation, Cauda Equina Syndrome.",
    },
    symptoms: {
      fa: ["کمردرد تیرکشنده به باسن و پشت پا (سیاتیک)", "گزگز و بی‌حسی ساق و کف پا", "ضعف دورسی‌فلکشن یا پلانتارفلکشن پا"],
      en: ["Radiating low back pain down posterior leg", "Dermatomal paresthesia", "Foot drop or plantarflexion weakness"],
    },
    regionalEffects: {
      fa: "فشار دیسک L4-L5 / L5-S1 ← تحریک عصب سیاتیک در مسیر اندام تحتانی + مثبت‌شدن تست SLR.",
      en: "L4–L5 / L5–S1 compression → sciatic nerve irritation along lower extremity; positive Straight Leg Raise.",
    },
    diagnosticCriteria: {
      fa: "تست بالا آوردن پای صاف (SLR) + کاهش رفلکس آشیل (S1) + MRI ستون فقرات کمری.",
      en: "Positive Straight Leg Raise (SLR) + diminished ankle jerk (S1) + Lumbar Spine MRI.",
    },
    redFlags: {
      fa: "بی‌حسی زینی (Saddle Anesthesia) و بی‌اختیاری ادرار ← سندرم دم اسب (جراحی اورژانسی!).",
      en: "Saddle anesthesia & urinary retention/incontinence → Cauda Equina Syndrome (emergent decompression!).",
    },
    pathologyVisual: { kind: "inflammation", severity: 0.82 },
    aliases: ["دیسک کمر", "سیاتیک", "فتق دیسک", "دم اسب", "disc herniation", "sciatica", "l4-l5"],
    source: "Magee Orthopedic Physical Assessment 7th Ed / Harrison's 21st Ed, Ch 14",
    sites: [
      {
        fa: "دیسک‌های L4-L5 و L5-S1 و دم اسب",
        en: "L4-L5 / L5-S1 discs & Cauda equina",
        male: ["intervertebral_disc_l4_l5", "intervertebral_disc_l5_s1", "cauda_equina"],
        female: [],
      },
      {
        fa: "عصب سیاتیک",
        en: "Sciatic nerve",
        male: ["sciatic_nerve_l", "sciatic_nerve_r"],
        female: [],
      },
    ],
  },
  {
    id: "carpal-tunnel-syndrome",
    category: "nervous",
    name: { fa: "سندرم تونل کارپال (CTS)", en: "Carpal Tunnel Syndrome" },
    summary: {
      fa: "گیرافتادگی و فشردگی عصب مدین (Median Nerve) در حین عبور از تونل مچ دستی زیر رتیناکولوم فلکسور.",
      en: "Compression neuropathy of the median nerve within the carpal tunnel beneath the flexor retinaculum at the wrist.",
    },
    effect: {
      fa: "دمیلیناسیون موضعی عصب مدین، درد شبانه و در مراحل پیشرفته آتروفی عضلات تنار (شست).",
      en: "Focal demyelination, nocturnal paresthesias in digits 1–3.5, and late thenar eminence atrophy.",
    },
    symptoms: {
      fa: ["گزگز و خواب‌رفتگی انگشتان شست، اشاره و میانی", "تشدید درد در شب (بهبود با تکان دادن دست)", "کاهش قدرت گرفتن اشیاء"],
      en: ["Paresthesia of thumb, index & middle fingers", "Nocturnal waking (flick sign)", "Weak grip / dropping objects"],
    },
    regionalEffects: {
      fa: "فشار در کپسول مفصل مچ دست ← اختلال حس سطح پالمار ۳.۵ انگشت لترال و ضعف ابداکشن شست.",
      en: "Wrist tunnel compression → palmar sensory loss in lateral 3.5 digits & abductor pollicis brevis weakness.",
    },
    diagnosticCriteria: {
      fa: "تست‌های Phalen و Tinel مثبت + تأیید با الکترومیوگرافی و سرعت هدایت عصبی (NCS/EMG).",
      en: "Positive Phalen & Tinel signs + Nerve Conduction Study (NCS) slowing across wrist.",
    },
    pathologyVisual: { kind: "stenosis", severity: 0.7 },
    linkedSurgicalSpaceId: "carpal_tunnel",
    aliases: ["تونل کارپال", "عصب مدین", "خواب رفتن دست", "cts", "carpal tunnel", "median nerve"],
    source: "Magee Orthopedic Assessment 7th Ed / Bates' Guide 13th Ed",
    sites: [
      {
        fa: "عصب مدین و مفصل مچ دست",
        en: "Median nerve & radiocarpal joint",
        male: ["median_nerve_l", "median_nerve_r", "articular_capsule_of_radiocarpal_joint_l", "articular_capsule_of_radiocarpal_joint_r"],
        female: [],
      },
    ],
  },
  {
    id: "acute-cholecystitis",
    category: "digestive",
    name: { fa: "کوله‌سیستیت حاد (التهاب کیسه صفرا)", en: "Acute Cholecystitis" },
    summary: {
      fa: "التهاب حاد دیواره کیسه صفرا عمدتاً در اثر گیر افتادن سنگ در مجرای سیستیک و اتساع و ایسکمی ثانویه.",
      en: "Acute gallbladder inflammation typically triggered by cystic duct gallstone impaction causing distension and secondary infection.",
    },
    effect: {
      fa: "ادم، ایسکمی جدار کیسه صفرا و در صورت عدم درمان: گانگرن، آمپیم یا سوراخ‌شدگی کیسه صفرا.",
      en: "Wall edema, ischemia, and risk of gangrenous cholecystitis, empyema, or perforation.",
    },
    symptoms: {
      fa: ["درد شدید و مداوم ربع فوقانی راست شکم (RUQ) >۶ ساعت", "انتشار درد به کتف راست", "تب، تهوع و استفراغ"],
      en: ["Persistent RUQ pain (>6 hours)", "Radiation to right scapula", "Fever, nausea & vomiting"],
    },
    regionalEffects: {
      fa: "التهاب کیسه صفرا و مجرای صفراوی ← تحریک عصب فرنیک و درد ارجاعی به شانه/کتف راست + علامت مورفی مثبت.",
      en: "Gallbladder/bile duct inflammation → referred right scapular pain & positive Murphy's sign.",
    },
    diagnosticCriteria: {
      fa: "علامت مورفی مثبت + سونوگرافی RUQ (ضخامت دیواره >۳ mm، مایع اطراف کیسه، مورفی سونوگرافیک).",
      en: "Murphy's sign + RUQ Ultrasound (wall thickening >3 mm, pericholecystic fluid, sonographic Murphy's).",
    },
    pathologyVisual: { kind: "inflammation", severity: 0.84 },
    linkedSurgicalSpaceId: "calots_triangle",
    aliases: ["کوله سیستیت", "التهاب کیسه صفرا", "مورفی", "cholecystitis", "murphy", "gallbladder"],
    source: "Schwartz's Principles of Surgery 11th Ed, Ch 32",
    sites: [
      {
        fa: "کیسه صفرا و مجرای صفراوی",
        en: "Gallbladder & bile duct",
        male: ["gallbladder", "bile_duct"],
        female: ["gallbladder", "bile_duct"],
      },
    ],
  },
  {
    id: "intestinal-obstruction",
    category: "digestive",
    name: { fa: "انسداد حاد روده باریک (SBO)", en: "Small Bowel Obstruction" },
    summary: {
      fa: "توقف مکانیکی عبور محتویات روده باریک (عمدتاً ناشی از چسبندگی‌های پس از جراحی، فتق یا تومور).",
      en: "Mechanical blockage of small intestinal luminal transit, most often due to postoperative adhesions or hernias.",
    },
    effect: {
      fa: "اتساع شدید لوپ‌های روده، ازدست‌دادن شدید آب و الکترولیت (Third-spacing) و خطر ایسکمی و نکروز روده (Strangulation).",
      en: "Proximal bowel distension, massive third-space fluid loss, and risk of strangulation necrosis.",
    },
    symptoms: {
      fa: ["دردهای کولیکی متناوب شکم", "استفراغ مکرر (زرد-سبز صفراوی)", "اتساع شکم", "عدم دفع گاز و مدفوع"],
      en: ["Colicky abdominal pain", "Bilious vomiting", "Abdominal distension", "Obstipation (no flatus/stool)"],
    },
    regionalEffects: {
      fa: "اتساع ژژنوم و ایلئوم ← افزایش فشار بر دیافراگم (تنگی نفس) و دهیدراتاسیون سیستمیک.",
      en: "Jejunal/ileal distension → diaphragmatic elevation & severe hypovolemia.",
    },
    diagnosticCriteria: {
      fa: "صداهای روده‌ای فلزی (High-pitched) + رادیوگرافی شکم (سطوح آب و هوای پله‌ای) + CT شکم برای یافتن نقطه انتقال.",
      en: "High-pitched tinkling bowel sounds + Upright X-ray (air-fluid levels) + CT transition point.",
    },
    redFlags: {
      fa: "تب، تاکی‌کاردی، دفاع شکمی و لاکتات بالا ← انسداد خفه‌شده (Strangulated SBO) — لاپاراتومی اورژانسی.",
      en: "Fever, peritoneal signs, elevated lactate → Strangulated SBO requiring emergent surgery.",
    },
    pathologyVisual: { kind: "stenosis", severity: 0.88 },
    aliases: ["انسداد روده", "ایلئوس", "sbo", "bowel obstruction", "jejunum"],
    source: "Schwartz's Principles of Surgery 11th Ed, Ch 28",
    sites: [
      {
        fa: "روده باریک (ژژنوم)",
        en: "Small intestine (jejunum)",
        male: ["jejunum"],
        female: ["jejunum"],
      },
    ],
  },
  {
    id: "inguinal-hernia",
    category: "digestive",
    name: { fa: "فتق اینگوینال (مغبنی)", en: "Inguinal Hernia" },
    summary: {
      fa: "بیرون‌زدگی ساک صفاقی یا لوپ روده از طریق کانال اینگوینال (غیرمستقیم از حلقه داخلی یا مستقیم از مثلث هسلباخ).",
      en: "Protrusion of peritoneal contents or bowel through the inguinal canal (indirect via internal ring or direct via Hesselbach triangle).",
    },
    effect: {
      fa: "توده کشاله‌ران که با سرفه/زورزدن بزرگ می‌شود؛ در صورت گیرافتادگی (Incarceration) منجر به انسداد و ایسکمی روده می‌شود.",
      en: "Reducible groin bulge; incarceration risks bowel obstruction and strangulation.",
    },
    symptoms: {
      fa: ["توده یا برجستگی در ناحیه کشاله‌ران", "احساس سنگینی یا درد مبهم با سرفه و بلندکردن جسم سنگین"],
      en: ["Groin bulge accentuated by coughing/Valsalva", "Dragging discomfort in inguinal region"],
    },
    regionalEffects: {
      fa: "عبور محتویات شکمی از بالای رباط اینگوینال ← فشار موضعی در کانال مغبنی و تهدید لوپ‌های ژژنوم.",
      en: "Herniation superior to the inguinal ligament threatening entrapped small bowel loops.",
    },
    diagnosticCriteria: {
      fa: "معاینه بالینی در حالت ایستاده با مانور والسالوا (لمس ضربه سرفه در کانال اینگوینال).",
      en: "Standing physical exam with Valsalva cough impulse; US if occult.",
    },
    redFlags: {
      fa: "فتق غیرقابل جااندازی، سفت، دردناک و قرمز ← استرانگولاسیون (جراحی اورژانسی).",
      en: "Irreducible, tender, erythematous bulge → strangulation requiring immediate repair.",
    },
    pathologyVisual: { kind: "hypertrophy", severity: 0.72 },
    linkedSurgicalSpaceId: "hesselbachs_triangle",
    aliases: ["فتق", "اینگوینال", "مغبنی", "هسلباخ", "hernia", "inguinal", "hesselbach"],
    source: "Schwartz's Principles of Surgery 11th Ed, Ch 37",
    sites: [
      {
        fa: "رباط اینگوینال و روده باریک",
        en: "Inguinal ligament & small bowel",
        male: ["inguinal_ligament_l", "jejunum"],
        female: [],
      },
    ],
  },
  {
    id: "graves-disease",
    category: "endocrine",
    name: { fa: "بیماری گریوز (پرکاری خودایمنی تیروئید)", en: "Graves' Disease (Hyperthyroidism)" },
    summary: {
      fa: "تولید اتوآنتی‌بادی‌های محرک گیرنده TSH (TRAb) که سبب بزرگی منتشر غده تیروئید و ترشح بیش‌ازحد هورمون‌های T3/T4 می‌شود.",
      en: "Autoimmune activation of TSH receptors by stimulating IgG antibodies, causing diffuse goiter and thyrotoxicosis.",
    },
    effect: {
      fa: "افزایش شدید متابولیسم پایه، تحریک سمپاتیک قلب (تاکی‌کاردی/فیبریلاسیون دهلیزی) و اگزوفتالمی چشم.",
      en: "Hypermetabolic state, cardiac beta-adrenergic sensitization (tachycardia/AFib), and infiltrative ophthalmopathy.",
    },
    symptoms: {
      fa: ["کاهش وزن با وجود افزایش اشتها", "تپش قلب و عدم تحمل گرما", "لرزش ظریف دست‌ها (ترمور)", "بیرون‌زدگی چشم‌ها"],
      en: ["Weight loss despite hyperphagia", "Palpitations & heat intolerance", "Fine tremor", "Exophthalmos"],
    },
    regionalEffects: {
      fa: "بزرگی منتشر تیروئید در گردن ← تحریک مداوم میوکارد و گره سینوسی + التهاب بافت پشت چشم.",
      en: "Diffuse thyroid hyperplasia → cardiac hypercontractility/tachycardia + retro-orbital inflammation.",
    },
    diagnosticCriteria: {
      fa: "کاهش شدید TSH + افزایش Free T4/T3 + مثبت‌بودن TSI (TRAb) و جذب منتشر رادیوآیودین.",
      en: "Suppressed TSH + elevated Free T4/T3 + positive TSI/TRAb + diffuse RAIU uptake.",
    },
    redFlags: {
      fa: "طوفان تیروئیدی (Thyroid Storm): تب بالا، تاکی‌کاردی شدید و دلیریوم — پروپرانولول + PTU + ید.",
      en: "Thyroid Storm: hyperpyrexia, severe tachycardia, delirium — beta-blocker + PTU + iodine.",
    },
    pathologyVisual: { kind: "hypertrophy", severity: 0.78, rhythmId: "sinus_tachycardia" },
    aliases: ["گریوز", "پرکاری تیروئید", "گواتر", "تیروئید", "graves", "hyperthyroidism"],
    source: "Harrison's 21st Ed, Ch 377 / Robbins 10th Ed, Ch 24",
    sites: [
      {
        fa: "غده تیروئید",
        en: "Thyroid gland",
        male: ["thyroid_gland"],
        female: [],
      },
      {
        fa: "بطن چپ (تحریک متابولیک)",
        en: "Left ventricle (thyrotoxic effect)",
        male: ["left_ventricle"],
        female: [],
      },
    ],
  },
  {
    id: "splenomegaly-rupture",
    category: "cardiovascular",
    name: { fa: "اسپلنومگالی و پارگی طحال", en: "Splenomegaly & Splenic Rupture" },
    summary: {
      fa: "بزرگ‌شدن پاتولوژیک طحال (در هیپرتانسیون پورت، لنفوم یا عفونت) یا پارگی کپسول طحال به دنبال ترومای بلانت ربع فوقانی چپ.",
      en: "Pathologic splenic enlargement or capsular laceration following blunt trauma to the left upper quadrant.",
    },
    effect: {
      fa: "خونریزی سریع داخل صفاقی (هموپریتوئن) و شوک هموراژیک، یا هایپراسپلنیسم و سیتوپنی.",
      en: "Rapid intraperitoneal hemorrhage and hemorrhagic shock, or hypersplenism with pancytopenia.",
    },
    symptoms: {
      fa: ["درد شدید ربع فوقانی چپ شکم (LUQ)", "درد ارجاعی به شانه چپ (علامت Kehr)", "سرگیجه و افت فشار"],
      en: ["Severe LUQ abdominal pain", "Referred left shoulder pain (Kehr's sign)", "Dizziness & hypotension"],
    },
    regionalEffects: {
      fa: "خونریزی طحال ← تحریک دیافراگم چپ توسط خون ← درد ارجاعی شانه چپ از طریق عصب فرنیک.",
      en: "Splenic hemorrhage irritating left hemidiaphragm → phrenic-mediated left shoulder pain.",
    },
    diagnosticCriteria: {
      fa: "سونوگرافی FAST مثبت (مایع آزاد در حفره طحالی-کلیوی) یا CT شکم با کنتراست.",
      en: "Positive FAST ultrasound (free fluid in splenorenal recess) or contrast Abdominal CT.",
    },
    redFlags: {
      fa: "ناپایداری همودینامیک با FAST مثبت ← اسپلنکتومی اورژانسی.",
      en: "Hemodynamic instability with positive FAST → emergent laparotomy/splenectomy.",
    },
    pathologyVisual: { kind: "hemorrhage", severity: 0.88 },
    aliases: ["طحال", "پارگی طحال", "اسپلنومگالی", "kehr", "spleen", "splenic rupture"],
    source: "ATLS 10th Ed / Schwartz's Principles of Surgery 11th Ed, Ch 34",
    sites: [
      {
        fa: "طحال",
        en: "Spleen",
        male: ["spleen"],
        female: ["diaphragmatic_surface_of_spleen", "hilum_of_spleen"],
      },
    ],
  },
  {
    id: "glaucoma",
    category: "nervous",
    name: { fa: "گلوکوم (آب سیاه و افزایش فشار چشم)", en: "Glaucoma (Angle-Closure / Open-Angle)" },
    summary: {
      fa: "نوروپاتی پیش‌رونده عصب بینایی در اثر اختلال تخلیه مایع زلالیه و افزایش فشار داخل چشمی (IOP > ۲۱ mmHg).",
      en: "Progressive optic neuropathy caused by impaired aqueous humor outflow and elevated intraocular pressure.",
    },
    effect: {
      fa: "ادم قرنیه، تخریب آکسون‌های شبکیه و کاهش پیش‌رونده میدان دید محیطی (دید تونلی) تا نابینایی.",
      en: "Corneal edema, retinal ganglion cell loss, progressive peripheral visual field loss, and irreversible blindness.",
    },
    symptoms: {
      fa: ["در نوع حاد زاویه‌بسته: درد شدید چشم و سردرد", "دیدن هاله اطراف نور", "قرمزی چشم و مردمک نیمه‌گشاد ثابت", "تهوع"],
      en: ["Acute angle-closure: severe eye pain & headache", "Halos around lights", "Fixed mid-dilated pupil", "Nausea"],
    },
    regionalEffects: {
      fa: "افزایش فشار در اتاق قدامی چشم ← ادم قرنیه + فشردگی سر عصب بینایی و شریان مرکزی شبکیه.",
      en: "Anterior chamber pressure rise → corneal edema & compression of retinal vessels / optic disc.",
    },
    diagnosticCriteria: {
      fa: "تونومتری (IOP > ۲۱ mmHg، در حمله حاد اغلب > ۴۰)، گونیوسکوپی و فوندوسکوپی (Cup-to-Disc Ratio > ۰.۶).",
      en: "Tonometry (IOP >21 mmHg), gonioscopy, and fundoscopy (increased cup-to-disc ratio).",
    },
    redFlags: {
      fa: "گلوکوم حاد زاویه‌بسته: اورژانس چشم‌پزشکی — استازولامید IV + پیلوکارپین + ایریدوتومی لیزری.",
      en: "Acute angle-closure: ocular emergency — IV acetazolamide + pilocarpine + laser iridotomy.",
    },
    pathologyVisual: { kind: "hypertrophy", severity: 0.85 },
    aliases: ["گلوکوم", "آب سیاه", "فشار چشم", "glaucoma", "iop"],
    source: "Harrison's 21st Ed, Ch 28 / Yanoff & Duker Ophthalmology",
    sites: [
      {
        fa: "اتاق قدامی، قرنیه و شریان شبکیه",
        en: "Anterior chamber, cornea & retinal artery",
        male: ["anterior_chamber_of_eyeball_l", "anterior_chamber_of_eyeball_r", "cornea_l", "cornea_r", "central_retinal_artery_l"],
        female: [],
      },
    ],
  },
  {
    id: "cataract",
    category: "nervous",
    name: { fa: "آب مروارید (کاتاراکت)", en: "Cataract (Lens Opacification)" },
    summary: {
      fa: "کدرشدن تدریجی عدسی شفاف چشم به دلیل تجمع پروتئین‌های دناتوره و استرس اکسیداتیو (مرتبط با سن، دیابت یا استروئید).",
      en: "Progressive opacification of the crystalline lens due to protein aggregation and oxidative damage.",
    },
    effect: {
      fa: "پراکندگی نور پیش از رسیدن به شبکیه، کاهش حدت بینایی بدون درد و افت تمایز رنگ‌ها.",
      en: "Light scattering prior to retinal focus, causing painless progressive visual blurring and glare.",
    },
    symptoms: {
      fa: ["تاری تدریجی و بدون درد دید", "خیره‌شدن چشم در نور شب (Glare)", "کاهش شفافیت رنگ‌ها"],
      en: ["Painless progressive blurred vision", "Nighttime glare/halos", "Faded color perception"],
    },
    regionalEffects: {
      fa: "کدورت موضعی در عدسی چشم (Lens) با حفظ عملکرد طبیعی قرنیه و عصب بینایی.",
      en: "Localized crystalline lens opacification with preserved optic nerve function.",
    },
    diagnosticCriteria: {
      fa: "کاهش رفلکس قرمز (Red Reflex) در افتالموسکوپی و مشاهده کدورت عدسی در اسلیت‌لمپ.",
      en: "Diminished red reflex on ophthalmoscopy and lens opacity on slit-lamp exam.",
    },
    pathologyVisual: { kind: "fibrosis", severity: 0.65 },
    aliases: ["آب مروارید", "کاتاراکت", "عدسی چشم", "cataract", "lens"],
    source: "Harrison's 21st Ed, Ch 28",
    sites: [
      {
        fa: "عدسی چشم",
        en: "Crystalline lens",
        male: ["lens_l", "lens_r"],
        female: [],
      },
    ],
  },
];

// Hydrate every catalog disease with its textbook-grounded 3-stage multi-organ pathology profile
for (const entry of diseases) {
  const profile = STAGED_PATHOLOGY_PROFILES[entry.id];
  if (profile) {
    if (!entry.stages) entry.stages = profile.stages;
    if (!entry.organEffects) entry.organEffects = profile.organEffects;
  }
}

const CATEGORY_DEFAULT_PATHOLOGY: Record<Disease["category"], PathologyVisualKind> = {
  cardiovascular: "ischemia",
  respiratory: "inflammation",
  digestive: "inflammation",
  renal: "stone",
  nervous: "demyelination",
  endocrine: "hypertrophy",
  skeletal: "fibrosis",
  reproductive: "hypertrophy",
};

export const DEFAULT_CLINICAL_REVIEW = {
  lastReviewed: "2026-11",
  reviewedBy: "HOOMAAN Clinical Editorial Board",
} as const;

export function resolveDiseaseReviewMeta(d: Disease): {
  lastReviewed: string;
  reviewedBy: string;
} {
  return {
    lastReviewed: d.lastReviewed ?? DEFAULT_CLINICAL_REVIEW.lastReviewed,
    reviewedBy: d.reviewedBy ?? DEFAULT_CLINICAL_REVIEW.reviewedBy,
  };
}

/**
 * Resolves the 3D pathology visual effect and optional cardiac rhythm for any Disease entry.
 */
export function getDiseasePathologySpec(d: Disease): {
  kind: PathologyVisualKind;
  severity: number;
  rhythmId?: HeartRhythmId;
} {
  if (d.pathologyVisual) return d.pathologyVisual;
  return {
    kind: CATEGORY_DEFAULT_PATHOLOGY[d.category],
    severity: 0.78,
  };
}

/**
 * Resolves per-organ 3D pathology effects for a disease at a given clinical stage (1..3).
 * Uses structured `organEffects` when defined (e.g., staged multi-organ cascades like cirrhosis),
 * falling back to uniform `sites` + `getDiseasePathologySpec` for legacy entries.
 */
export function resolveDiseaseOrganEffects(
  d: Disease,
  model: GenderModel,
  stage: DiseaseStage,
  organs: Record<string, ManifestOrgan>,
): ResolvedOrganPathology[] {
  if (d.organEffects && d.organEffects.length > 0) {
    const resolved: ResolvedOrganPathology[] = [];
    const seen = new Set<string>();
    for (const effect of d.organEffects) {
      const stageSpec = effect.byStage[stage];
      if (!stageSpec) continue;
      for (const organId of effect[model] ?? []) {
        if (!organs[organId] || seen.has(organId)) continue;
        seen.add(organId);
        resolved.push({
          organId,
          labelFa: effect.fa,
          labelEn: effect.en,
          kind: stageSpec.kind,
          severity: stageSpec.severity,
          ...(stageSpec.scaleMultiplier !== undefined ? { scaleMultiplier: stageSpec.scaleMultiplier } : {}),
          ...(stageSpec.surfacePattern !== undefined ? { surfacePattern: stageSpec.surfacePattern } : {}),
          role: effect.role,
          mechanismFa: stageSpec.mechanism.fa,
          mechanismEn: stageSpec.mechanism.en,
        });
      }
    }
    return resolved;
  }

  const spec = getDiseasePathologySpec(d);
  const resolved: ResolvedOrganPathology[] = [];
  const seen = new Set<string>();
  for (const site of d.sites) {
    for (const organId of site[model] ?? []) {
      if (!organs[organId] || seen.has(organId)) continue;
      seen.add(organId);
      resolved.push({
        organId,
        labelFa: site.fa,
        labelEn: site.en,
        kind: spec.kind,
        severity: spec.severity,
      });
    }
  }
  return resolved;
}

/**
 * Searches the disease catalog by normalized text match across name, summary, symptoms, signs, aliases, and sites.
 */
export function searchDiseases(query: string): Disease[] {
  const needle = normalizeMedicalSearchTerm(query);
  if (!needle) return diseases;

  return diseases.filter((d) => {
    const haystack = [
      d.name.fa,
      d.name.en,
      d.summary.fa,
      d.summary.en,
      d.effect.fa,
      d.effect.en,
      d.clinicalSigns?.fa ?? "",
      d.clinicalSigns?.en ?? "",
      d.regionalEffects?.fa ?? "",
      d.regionalEffects?.en ?? "",
      d.diagnosticCriteria?.fa ?? "",
      d.diagnosticCriteria?.en ?? "",
      ...(d.symptoms?.fa ?? []),
      ...(d.symptoms?.en ?? []),
      ...(d.aliases || []),
      ...d.sites.flatMap((s) => [s.fa, s.en]),
    ];

    return haystack.some((text) =>
      normalizeMedicalSearchTerm(text).includes(needle),
    );
  });
}

/**
 * Retrieves all diseases mapped to an anatomical structure ID for a specific gender model.
 */
export function diseasesForStructure(id: string, model: "male" | "female"): Disease[] {
  const cleanId = id.trim().toLowerCase();
  if (!cleanId) return [];

  return diseases.filter(
    (d) =>
      d.sites.some((site) => site[model].some((mappedId) => mappedId.toLowerCase() === cleanId)) ||
      (d.organEffects ?? []).some((eff) =>
        eff[model].some((mappedId) => mappedId.toLowerCase() === cleanId),
      ),
  );
}
