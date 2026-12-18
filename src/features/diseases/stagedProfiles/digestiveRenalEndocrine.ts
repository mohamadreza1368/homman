import type { StagedPathologyProfile } from "./cardioRespiratory";

/**
 * Staged multi-organ 3D pathophysiology profiles for Digestive (8 remaining; cirrhosis is inline in catalog.ts),
 * Renal (2), and Endocrine (2) diseases.
 * Grounded in Robbins & Cotran (10th ed., Ch. 17–20, 24), Harrison's (21st ed.), and Schwartz's Surgery.
 */
export const DIGESTIVE_RENAL_ENDOCRINE_PROFILES: Record<string, StagedPathologyProfile> = {
  appendicitis: {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: انسداد لومن و ادم مخاطی آپاندیس", en: "Stage 1: Luminal Obstruction & Early Edema" },
        summary: {
          fa: "انسداد توسط فکالیت یا هیپرپلازی لنفوئید سبب افزایش فشار داخل لومن و درد احشایی دور ناف می‌شود.",
          en: "Fecalith or lymphoid obstruction elevates intraluminal pressure, causing periumbilical visceral pain.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: آپاندیسیت چرکی ترانس‌مورال و التهاب مزوآپاندیس", en: "Stage 2: Suppurative Transmural Appendicitis" },
        summary: {
          fa: "ارتشاح نوتروفیلی تمام جدار و تحریک صفاق جداری (مهاجرت درد به نقطه مک‌برنی در RLQ).",
          en: "Transmural neutrophilic exudate irritates parietal peritoneum, localizing pain to McBurney's point.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: آپاندیسیت گانگرنه/پرفوره و التهاب کولون صعودی", en: "Stage 3: Gangrenous/Perforated Appendicitis & Local Peritonitis" },
        summary: {
          fa: "ایسکمی و پارگی جدار آپاندیس همراه با التهاب شدید کولون صعودی مجاور و خطر آبسه/پریتونیت.",
          en: "Ischemic wall necrosis and perforation with surrounding right-colon/cecal peritonitis.",
        },
      },
    ],
    organEffects: [
      {
        fa: "آپاندیس کرمی‌شکل و مزوآپاندیس",
        en: "Vermiform Appendix & Mesoappendix",
        male: ["vermiform_appendix", "meso_appendix"],
        female: ["vermiform_appendix"],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.56,
            scaleMultiplier: 1.15,
            surfacePattern: "edematous",
            mechanism: {
              fa: "انسداد لومن و اتساع ادمی اولیه آپاندیس (+۱۵٪).",
              en: "Luminal obstruction causing early edematous appendiceal distension (+15%).",
            },
          },
          2: {
            kind: "inflammation",
            severity: 0.84,
            scaleMultiplier: 1.32,
            surfacePattern: "edematous",
            mechanism: {
              fa: "تورم چرکی ترانس‌مورال (+۳۲٪) و پرخونی عروق مزوآپاندیس.",
              en: "Acute suppurative swelling (+32%) with mesoappendiceal vascular engorgement.",
            },
          },
          3: {
            kind: "ischemia",
            severity: 0.96,
            scaleMultiplier: 1.4,
            surfacePattern: "granular",
            mechanism: {
              fa: "نکروز گانگرنه و پارگی جدار آپاندیس (+۴۰٪) با ترشح چرکی.",
              en: "Gangrenous ischemia and perforation (+40%) spilling purulent exudate.",
            },
          },
        },
      },
      {
        fa: "کولون صعودی / سکوم (التهاب مجاور)",
        en: "Ascending Colon / Cecum (Adjacent Peritonitis)",
        male: ["ascending_colon"],
        female: ["caecum"],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "inflammation",
            severity: 0.72,
            scaleMultiplier: 1.07,
            surfacePattern: "edematous",
            mechanism: {
              fa: "التهاب واکنشی و ادم جدار سکوم/کولون صعودی در پی پارگی آپاندیس.",
              en: "Reactive cecal/ascending colon wall edema from localized peritonitis.",
            },
          },
        },
      },
    ],
  },

  gallstones: {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: کله‌لیتیاز بدون انسداد (سنگ‌های ساکت)", en: "Stage 1: Uncomplicated Cholelithiasis" },
        summary: {
          fa: "تشکیل سنگ‌های کلسترولی یا پیگمانته درون کیسه صفرا بدون اتساع شدید جدار.",
          en: "Cholesterol or pigment stones form within the gallbladder lumen without acute obstruction.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: گیرکردن سنگ در مجرای سیستیک و کولیک صفراوی", en: "Stage 2: Cystic Duct Impaction & Gallbladder Distension" },
        summary: {
          fa: "انسداد خروجی کیسه صفرا پس از غذای چرب باعث اتساع حاد کیسه صفرا و درد شدید RUQ می‌شود.",
          en: "Postprandial neck impaction distends the gallbladder, provoking episodic biliary colic.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: کلدوکولیتیاز (انسداد مجرای صفراوی مشترک) و کلستاز", en: "Stage 3: Choledocholithiasis & Obstructive Cholestasis" },
        summary: {
          fa: "عبور سنگ به مجرای صفراوی مشترک ← اتساع مجاری، زردی انسدادی و خطر پانکراتیت صفراوی.",
          en: "Stone migration into the common bile duct causes biliary dilation, obstructive jaundice, and pancreatitis risk.",
        },
      },
    ],
    organEffects: [
      {
        fa: "کیسه صفرا",
        en: "Gallbladder",
        male: ["gallbladder"],
        female: ["gallbladder"],
        role: "primary",
        byStage: {
          1: {
            kind: "stone",
            severity: 0.52,
            scaleMultiplier: 1.04,
            surfacePattern: "granular",
            mechanism: {
              fa: "فوق‌اشباع‌شدن صفرا و تشکیل سنگ‌های کلسترولی درون کیسه صفرا.",
              en: "Bile supersaturation and intraluminal cholesterol gallstone formation.",
            },
          },
          2: {
            kind: "stone",
            severity: 0.8,
            scaleMultiplier: 1.24,
            surfacePattern: "edematous",
            mechanism: {
              fa: "گیرکردن سنگ در گردن کیسه صفرا ← اتساع دردناک (+۲۴٪) و کولیک صفراوی.",
              en: "Neck impaction causing painful distension (+24%) and biliary colic.",
            },
          },
          3: {
            kind: "inflammation",
            severity: 0.9,
            scaleMultiplier: 1.32,
            surfacePattern: "edematous",
            mechanism: {
              fa: "اتساع شدید و التهاب شیمیایی/باکتریال جدار کیسه صفرا (+۳۲٪).",
              en: "Marked distension and acute wall inflammation (+32%).",
            },
          },
        },
      },
      {
        fa: "مجرای صفراوی مشترک (کلدوک)",
        en: "Common Bile Duct",
        male: ["bile_duct"],
        female: ["bile_duct"],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "dilation",
            severity: 0.84,
            scaleMultiplier: 1.28,
            mechanism: {
              fa: "انسداد سنگ در مجرای مشترک ← اتساع مجرای صفراوی (+۲۸٪) و زردی انسدادی.",
              en: "Common bile duct stone obstruction → biliary tree dilation (+28%) and obstructive jaundice.",
            },
          },
        },
      },
      {
        fa: "کبد و پانکراس (کلستاز و خطر پانکراتیت صفراوی)",
        en: "Liver & Pancreas (Cholestasis & Gallstone Pancreatitis Risk)",
        male: ["liver", "pancreas"],
        female: ["bare_area_of_liver", "head_of_pancreas"],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "congestion",
            severity: 0.62,
            scaleMultiplier: 1.06,
            mechanism: {
              fa: "پس‌زدگی صفرا به کبد (کلستاز) و رفلاکس به مجرای پانکراس (خطر پانکراتیت حاد).",
              en: "Upstream hepatic cholestasis and pancreatic duct reflux risk.",
            },
          },
        },
      },
    ],
  },

  pancreatitis: {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: پانکراتیت حاد ادمی بینابینی", en: "Stage 1: Acute Interstitial Edematous Pancreatitis" },
        summary: {
          fa: "فعال‌سازی نابجای تریپسین درون آسینارها باعث تورم و ادم حاد پارانشیم پانکراس می‌شود.",
          en: "Premature intra-acinar trypsinogen activation triggers acute interstitial pancreatic edema.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: التهاب شدید + ادم دوازدهه و مجرای صفراوی", en: "Stage 2: Severe Peripancreatic Inflammation & Duodenal Edema" },
        summary: {
          fa: "گسترش اگزودای آنزیمی به فضای خلف‌صفاقی، ایلئوس موضعی دوازدهه و فشار به مجرای صفراوی.",
          en: "Enzymatic peripancreatic exudate induces duodenal ileus and distal bile duct compression.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: پانکراتیت نکروزان هموراژیک + SIRS و آسیب کلیوی/ریوی", en: "Stage 3: Necrotizing Pancreatitis + Multi-Organ SIRS" },
        summary: {
          fa: "نکروز چربی و خونریزی پارانشیم پانکراس همراه با افت حجم داخل‌عروقی، ایسکمی کلیه و افیوژن جنب چپ.",
          en: "Parenchymal necrosis and third-spacing trigger systemic hypoperfusion, AKI, and reactive pleural effusion.",
        },
      },
    ],
    organEffects: [
      {
        fa: "پانکراس (پارانشیم و سر/تنه/دم)",
        en: "Pancreas (Parenchyma)",
        male: ["pancreas"],
        female: ["head_of_pancreas", "body_of_pancreas", "tail_of_pancreas"],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.62,
            scaleMultiplier: 1.14,
            surfacePattern: "edematous",
            mechanism: {
              fa: "تورم و ادم بینابینی حاد پانکراس (+۱۴٪) ناشی از خودهضمی آنزیمی.",
              en: "Acute interstitial pancreatic swelling (+14%) from autodigestive enzyme activation.",
            },
          },
          2: {
            kind: "inflammation",
            severity: 0.86,
            scaleMultiplier: 1.26,
            surfacePattern: "edematous",
            mechanism: {
              fa: "التهاب شدید و تجمع مایع حاد اطراف پانکراس (+۲۶٪).",
              en: "Severe parenchymal inflammation with acute peripancreatic fluid collections (+26%).",
            },
          },
          3: {
            kind: "hemorrhage",
            severity: 0.96,
            scaleMultiplier: 1.3,
            surfacePattern: "nodular",
            mechanism: {
              fa: "پانکراتیت نکروزان هموراژیک با نکروز چربی و خطر عفونت نکروز.",
              en: "Hemorrhagic necrotizing pancreatitis with saponified fat necrosis.",
            },
          },
        },
      },
      {
        fa: "دوازدهه و مجرای صفراوی (فشار و ادم مجاور)",
        en: "Duodenum & Bile Duct (Peripancreatic Edema)",
        male: ["duodenum", "bile_duct"],
        female: ["descending_part_of_duodenum", "bile_duct"],
        role: "secondary_mechanical",
        byStage: {
          2: {
            kind: "inflammation",
            severity: 0.58,
            scaleMultiplier: 1.08,
            surfacePattern: "edematous",
            mechanism: {
              fa: "ادم جدار دوازدهه (لوپ نگهبان) و فشار سر پانکراس بر مجرای صفراوی.",
              en: "Reactive duodenal wall edema (sentinel loop) and distal bile duct compression.",
            },
          },
          3: {
            kind: "inflammation",
            severity: 0.76,
            scaleMultiplier: 1.12,
            surfacePattern: "edematous",
            mechanism: {
              fa: "انسداد عملکردی دوازدهه و کلستاز فشاری شدید.",
              en: "Severe periduodenal inflammation and obstructive biliary compression.",
            },
          },
        },
      },
      {
        fa: "کلیه‌ها و پرده جنب (عوارض سیستمیک SIRS)",
        en: "Kidneys & Pleura (Systemic SIRS Complications)",
        male: ["kidney_l", "kidney_r", "pleura"],
        female: ["fibrous_capsule_of_kidney_l", "fibrous_capsule_of_kidney_r"],
        role: "systemic",
        byStage: {
          3: {
            kind: "ischemia",
            severity: 0.72,
            scaleMultiplier: 0.96,
            mechanism: {
              fa: "نشت گسترده مایع به فضای سوم ← افت پرفیوژن کلیه (AKI) و افیوژن واکنشی جنب.",
              en: "Massive third-spacing → prerenal AKI and sympathetic pleural effusion.",
            },
          },
        },
      },
    ],
  },

  "gastric-ulcer": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: گاستریت و اروزیون سطحی مخاط", en: "Stage 1: Mucosal Gastritis & Superficial Erosion" },
        summary: {
          fa: "آسیب سد دفاعی مخاط معده یا دوازدهه در اثر H. pylori یا NSAIDs با سوزش اپی‌گاستر.",
          en: "Breakdown of gastroduodenal mucosal defense causing superficial erosion and dyspepsia.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: زخم پپتیک عمقی در معده و دوازدهه", en: "Stage 2: Deep Peptic Ulcer Crater" },
        summary: {
          fa: "نفوذ زخم به زیرمخاط و لایه عضلانی همراه با التهاب و ادم حاشیه زخم.",
          en: "Ulceration penetrating muscularis mucosae into submucosa with surrounding wall edema.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: خونریزی گوارشی فوقانی یا پرفوراسیون", en: "Stage 3: Hemorrhagic / Perforated Peptic Ulcer" },
        summary: {
          fa: "فرسایش عروق زیرمخاطی (هماتمز و ملنا) یا سوراخ‌شدن تمام‌ضخامت جدار با پریتونیت حاد.",
          en: "Erosion into submucosal arteries (upper GI bleed) or full-thickness perforation.",
        },
      },
    ],
    organEffects: [
      {
        fa: "معده و مخاط معده",
        en: "Stomach & Gastric Mucosa",
        male: ["stomach", "mucosa_of_stomach"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.5,
            surfacePattern: "edematous",
            mechanism: {
              fa: "پرخونی و اروزیون سطحی مخاط آنتروم معده.",
              en: "Antral mucosal hyperemia and superficial epithelial erosion.",
            },
          },
          2: {
            kind: "inflammation",
            severity: 0.78,
            scaleMultiplier: 1.04,
            surfacePattern: "granular",
            mechanism: {
              fa: "زخم پپتیک عمقی با بستر فیبرینی و ادم حاشیه جدار معده.",
              en: "Deep punched-out peptic ulcer crater with edematous margins.",
            },
          },
          3: {
            kind: "hemorrhage",
            severity: 0.94,
            scaleMultiplier: 1.07,
            mechanism: {
              fa: "خونریزی شریانی فعال از کف زخم معده یا خطر پرفوراسیون قدامی.",
              en: "Active arterial bleeding from ulcer base or anterior perforation risk.",
            },
          },
        },
      },
      {
        fa: "دوازدهه (بخش فوقانی و نزولی)",
        en: "Duodenum (First & Second Parts)",
        male: ["duodenum"],
        female: ["superior_part_of_duodenum", "descending_part_of_duodenum"],
        role: "primary",
        byStage: {
          2: {
            kind: "inflammation",
            severity: 0.72,
            scaleMultiplier: 1.04,
            mechanism: {
              fa: "زخم پپتیک بولب دوازدهه با درد شبانه که با غذا موقتاً تسکین می‌یابد.",
              en: "Duodenal bulb ulceration causing classic nocturnal pain relieved briefly by food.",
            },
          },
          3: {
            kind: "hemorrhage",
            severity: 0.9,
            scaleMultiplier: 1.06,
            mechanism: {
              fa: "فرسایش زخم خلفی دوازدهه به شریان گاسترودئودنال (خونریزی شدید).",
              en: "Posterior duodenal ulcer eroding gastroduodenal artery causing brisk hemorrhage.",
            },
          },
        },
      },
    ],
  },

  "crohns-and-colitis": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: التهاب مخاطی اولیه روده", en: "Stage 1: Mild Mucosal Inflammation" },
        summary: {
          fa: "زخم‌های آفتی سطحی و ادم مخاطی در کولون یا ایلئوم ترمینال همراه با اسهال.",
          en: "Superficial aphthous ulcers and mucosal edema causing diarrhea and cramping.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: التهاب ترانس‌مورال و ضخیم‌شدن جدار روده", en: "Stage 2: Transmural Thickening & Cobblestone Mucosa" },
        summary: {
          fa: "درگیری تمام‌ضخامت جدار (نمای سنگ‌فرشی)، زخم‌های عمیق و خونریزی مخاطی کولون و روده باریک.",
          en: "Transmural wall thickening, cobblestone mucosa, and skip-lesion ulceration.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: تنگی فیبروتیک (Stricture) یا مگاکولون سمی", en: "Stage 3: Fibrostenotic Strictures / Toxic Megacolon" },
        summary: {
          fa: "فیبروز شدید جدار با انسداد روده (کرون) یا اتساع خطرناک کولون با ریسک پارگی (کولیت شدید).",
          en: "Dense mural fibrosis causing strictures (Crohn's) or toxic colonic dilation with perforation risk.",
        },
      },
    ],
    organEffects: [
      {
        fa: "کولون (صعودی، عرضی، نزولی، سیگموئید)",
        en: "Colon (Ascending, Transverse, Descending, Sigmoid)",
        male: ["ascending_colon", "transverse_colon", "descending_colon", "sigmoid_colon"],
        female: ["ascending_colon", "transverse_colon", "descending_colon", "sigmoid_colon", "rectum"],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.54,
            scaleMultiplier: 1.03,
            surfacePattern: "edematous",
            mechanism: {
              fa: "التهاب مخاطی منتشر و ادم دیواره کولون.",
              en: "Diffuse mucosal erythema, cryptitis, and colonic wall edema.",
            },
          },
          2: {
            kind: "inflammation",
            severity: 0.82,
            scaleMultiplier: 1.1,
            surfacePattern: "granular",
            mechanism: {
              fa: "زخم‌های عمیق مخاطی، شکنندگی جدار و اسهال خونی (+۱۰٪ تورم جدار).",
              en: "Deep ulceration, friable mucosa, and bloody diarrhea (+10% wall thickening).",
            },
          },
          3: {
            kind: "dilation",
            severity: 0.92,
            scaleMultiplier: 1.22,
            surfacePattern: "nodular",
            mechanism: {
              fa: "اتساع شدید مگاکولون سمی (+۲۲٪) یا تنگی‌های فیبروتیک با خطر پارگی.",
              en: "Severe toxic megacolon dilation (+22%) or fibrostenotic stricturing.",
            },
          },
        },
      },
      {
        fa: "روده باریک (ژژونوم / ایلئوم ترمینال)",
        en: "Small Intestine (Jejunum / Terminal Ileum)",
        male: ["jejunum"],
        female: ["terminal_ileum", "ileum"],
        role: "primary",
        byStage: {
          2: {
            kind: "inflammation",
            severity: 0.76,
            scaleMultiplier: 1.06,
            surfacePattern: "granular",
            mechanism: {
              fa: "التهاب ترانس‌مورال پرشی (Skip Lesions) و سوءجذب مواد غذایی.",
              en: "Transmural skip lesions in small bowel causing pain and malabsorption.",
            },
          },
          3: {
            kind: "fibrosis",
            severity: 0.88,
            scaleMultiplier: 0.9,
            surfacePattern: "nodular",
            mechanism: {
              fa: "فیبروز جدار و تنگی لومن (نشانه نخ — String Sign) با خطر انسداد و فیستول.",
              en: "Fibrostenotic luminal narrowing (string sign) causing obstructive episodes and fistulae.",
            },
          },
        },
      },
    ],
  },

  "acute-cholecystitis": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: انسداد مجرای سیستیک و ادم حاد جدار", en: "Stage 1: Cystic Duct Impaction & Acute Wall Edema" },
        summary: {
          fa: "انسداد پایدار گردن کیسه صفرا باعث تورم، افزایش فشار داخل لومن و علامت مورفی مثبت می‌شود.",
          en: "Sustained cystic duct obstruction causes edematous gallbladder swelling and positive Murphy sign.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: کله‌سیستیت چرکی حاد + التهاب مجرای صفراوی", en: "Stage 2: Suppurative Cholecystitis & Biliary Edema" },
        summary: {
          fa: "عفونت باکتریال ثانویه، ضخیم‌شدن شدید دیواره (>۴ mm) و مایع اطراف کیسه صفرا.",
          en: "Secondary bacterial superinfection with marked wall thickening (>4 mm) and pericholecystic fluid.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: کله‌سیستیت گانگرنه و پرخونی بستر کبدی", en: "Stage 3: Gangrenous Cholecystitis & Hepatic Bed Hyperemia" },
        summary: {
          fa: "ایسکمی جدار کیسه صفرا، خطر پارگی و التهاب واکنشی پارانشیم مجاور کبد.",
          en: "Ischemic wall gangrene with perforation risk and adjacent hepatic-bed hyperemia.",
        },
      },
    ],
    organEffects: [
      {
        fa: "کیسه صفرا",
        en: "Gallbladder",
        male: ["gallbladder"],
        female: ["gallbladder"],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.64,
            scaleMultiplier: 1.18,
            surfacePattern: "edematous",
            mechanism: {
              fa: "انسداد مجرای سیستیک و اتساع ادمی حاد کیسه صفرا (+۱۸٪).",
              en: "Cystic duct obstruction causing acute edematous distension (+18%).",
            },
          },
          2: {
            kind: "inflammation",
            severity: 0.88,
            scaleMultiplier: 1.32,
            surfacePattern: "edematous",
            mechanism: {
              fa: "التهاب چرکی حاد و ضخیم‌شدن شدید دیواره کیسه صفرا (+۳۲٪).",
              en: "Suppurative inflammation with markedly thickened tense wall (+32%).",
            },
          },
          3: {
            kind: "ischemia",
            severity: 0.96,
            scaleMultiplier: 1.38,
            surfacePattern: "granular",
            mechanism: {
              fa: "ایسکمی و گانگرن جدار کیسه صفرا (+۳۸٪) با خطر فوری پارگی.",
              en: "Wall ischemia and gangrenous necrosis (+38%) with high perforation risk.",
            },
          },
        },
      },
      {
        fa: "مجرای صفراوی مشترک",
        en: "Common Bile Duct",
        male: ["bile_duct"],
        female: ["bile_duct"],
        role: "secondary_mechanical",
        byStage: {
          2: {
            kind: "inflammation",
            severity: 0.6,
            scaleMultiplier: 1.14,
            mechanism: {
              fa: "ادم التهابی مجرای صفراوی در مثلث کالوت (+۱۴٪).",
              en: "Inflammatory edema of adjacent bile duct within Calot's triangle (+14%).",
            },
          },
          3: {
            kind: "inflammation",
            severity: 0.78,
            scaleMultiplier: 1.22,
            mechanism: {
              fa: "فشار التهابی بر مجرای مشترک (سندرم میریزی) و خطر کلانژیت.",
              en: "Extrinsic inflammatory compression (Mirizzi-like) and cholangitis risk.",
            },
          },
        },
      },
      {
        fa: "بستر کبدی مجاور",
        en: "Adjacent Hepatic Bed",
        male: ["liver"],
        female: ["bare_area_of_liver"],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "inflammation",
            severity: 0.56,
            scaleMultiplier: 1.03,
            mechanism: {
              fa: "پرخونی واکنشی پارانشیم کبد در مجاورت کیسه صفرای گانگرنه.",
              en: "Reactive hyperemia of adjacent hepatic parenchyma next to gangrenous gallbladder.",
            },
          },
        },
      },
    ],
  },

  "intestinal-obstruction": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: انسداد نسبی و اتساع اولیه ژژونوم", en: "Stage 1: Partial SBO & Early Proximal Dilation" },
        summary: {
          fa: "تجمع گاز و مایع بالادست محل چسبندگی همراه با درد کولیکی و صداهای روده پرفرکانس.",
          en: "Gas and fluid accumulate proximal to adhesions, producing colicky pain and high-pitched bowel sounds.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: انسداد کامل مکانیکی و ادم جدار روده", en: "Stage 2: Complete SBO & Bowel Wall Edema" },
        summary: {
          fa: "اتساع شدید حلقه‌های روده باریک، استفراغ صفراوی، توقف دفع گاز و نشت مایع به فضای سوم.",
          en: "Marked jejunal distension with bilious vomiting, obstipation, and wall edema.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: انسداد مختنق (Strangulated SBO) و ایسکمی/نکروز روده", en: "Stage 3: Strangulated SBO & Transmural Bowel Ischemia" },
        summary: {
          fa: "قطع جریان وریدی و شریانی مزانتریک ← نکروز جدار روده، اتساع معده و افت پرفیوژن کلیه.",
          en: "Compromised mesenteric perfusion causes transmural bowel necrosis, gastric distension, and prerenal AKI.",
        },
      },
    ],
    organEffects: [
      {
        fa: "ژژونوم (روده باریک متسع)",
        en: "Jejunum (Obstructed Small Bowel)",
        male: ["jejunum"],
        female: ["jejunum"],
        role: "primary",
        byStage: {
          1: {
            kind: "dilation",
            severity: 0.58,
            scaleMultiplier: 1.14,
            mechanism: {
              fa: "تجمع گاز و مایع در حلقه‌های بالادست ژژونوم (+۱۴٪).",
              en: "Proximal luminal gas/fluid accumulation (+14%).",
            },
          },
          2: {
            kind: "dilation",
            severity: 0.84,
            scaleMultiplier: 1.28,
            surfacePattern: "edematous",
            mechanism: {
              fa: "اتساع کامل مکانیکی (+۲۸٪) با ادم شدید جدار و سطح مایع-هوا.",
              en: "Complete mechanical distension (+28%) with wall edema and air-fluid levels.",
            },
          },
          3: {
            kind: "ischemia",
            severity: 0.96,
            scaleMultiplier: 1.34,
            surfacePattern: "edematous",
            mechanism: {
              fa: "اختناق عروقی مزانتر ← ایسکمی و نکروز ترانس‌مورال ژژونوم با خطر پارگی.",
              en: "Mesenteric vascular strangulation → transmural ischemia and perforation risk.",
            },
          },
        },
      },
      {
        fa: "معده (اتساع بالادست)",
        en: "Stomach (Upstream Distension)",
        male: ["stomach"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          2: {
            kind: "dilation",
            severity: 0.52,
            scaleMultiplier: 1.12,
            mechanism: {
              fa: "پس‌زدگی مایع و گاز به معده ← اتساع (+۱۲٪) و استفراغ شدید.",
              en: "Retrograde fluid/gas buildup distending the stomach (+12%).",
            },
          },
          3: {
            kind: "dilation",
            severity: 0.74,
            scaleMultiplier: 1.2,
            mechanism: {
              fa: "اتساع شدید معده (+۲۰٪) — نیازمند لوله‌گذاری NG برای دکمپرشن.",
              en: "Severe gastric distension (+20%) requiring nasogastric decompression.",
            },
          },
        },
      },
      {
        fa: "کلیه‌ها (کم‌آبی شدید فضای سوم)",
        en: "Kidneys (Third-Space Hypovolemia)",
        male: ["kidney_l", "kidney_r"],
        female: ["fibrous_capsule_of_kidney_l", "fibrous_capsule_of_kidney_r"],
        role: "systemic",
        byStage: {
          3: {
            kind: "ischemia",
            severity: 0.66,
            scaleMultiplier: 0.96,
            mechanism: {
              fa: "از دست رفتن مایعات در لومن روده ← کاهش حجم داخل‌عروقی و آسیب پیش‌کلیوی.",
              en: "Intraluminal third-spacing → hypovolemia and prerenal cortical ischemia.",
            },
          },
        },
      },
    ],
  },

  "inguinal-hernia": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: فتق اینگوینال قابل جااندازی (Reducible)", en: "Stage 1: Reducible Inguinal Hernia" },
        summary: {
          fa: "برآمدگی کیسه فتق از طریق کانال اینگوینال هنگام سرفه یا افزایش فشار شکم.",
          en: "Protrusion of peritoneal sac and bowel loop through the inguinal canal on straining.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: فتق گیرکرده (Incarcerated) با احتقان روده", en: "Stage 2: Incarcerated Hernia with Venous Congestion" },
        summary: {
          fa: "عدم بازگشت حلقه ژژونوم به حفره شکم، تورم کانال و احتقان وریدی جدار روده.",
          en: "Irreducible jejunal loop trapped at the inguinal ring with progressive venous congestion.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: فتق مختنق (Strangulated) و ایسکمی حاد روده", en: "Stage 3: Strangulated Hernia & Bowel Ischemia" },
        summary: {
          fa: "قطع خون‌رسانی حلقه روده داخل کیسه فتق ← نکروز حاد و اورژانس جراحی فوری.",
          en: "Arterial compromise of trapped bowel causing acute ischemic necrosis — surgical emergency.",
        },
      },
    ],
    organEffects: [
      {
        fa: "رباط و کانال اینگوینال چپ",
        en: "Left Inguinal Ligament & Canal",
        male: ["inguinal_ligament_l"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "hypertrophy",
            severity: 0.5,
            scaleMultiplier: 1.1,
            mechanism: {
              fa: "ضعف دیواره خلفی کانال اینگوینال و اتساع حلقه فتق (+۱۰٪).",
              en: "Posterior canal wall weakness and ring widening (+10%).",
            },
          },
          2: {
            kind: "inflammation",
            severity: 0.74,
            scaleMultiplier: 1.18,
            mechanism: {
              fa: "گیرکردن کیسه فتق و ادم بافتی در کانال اینگوینال (+۱۸٪).",
              en: "Incarceration with tense local swelling along the inguinal ring (+18%).",
            },
          },
          3: {
            kind: "inflammation",
            severity: 0.9,
            scaleMultiplier: 1.24,
            mechanism: {
              fa: "فشار حلقوی شدید (اختناق) روی گردن کیسه فتق (+۲۴٪).",
              en: "Tight constricting ring strangulating the herniated neck (+24%).",
            },
          },
        },
      },
      {
        fa: "ژژونوم (حلقه روده داخل کیسه فتق)",
        en: "Jejunum (Herniated Bowel Loop)",
        male: ["jejunum"],
        female: [],
        role: "secondary_mechanical",
        byStage: {
          2: {
            kind: "congestion",
            severity: 0.7,
            scaleMultiplier: 1.12,
            surfacePattern: "edematous",
            mechanism: {
              fa: "احتقان وریدی و ادم حلقه روده گیرکرده (+۱۲٪) همراه با علائم انسداد.",
              en: "Venous engorgement and edema of incarcerated jejunum (+12%).",
            },
          },
          3: {
            kind: "ischemia",
            severity: 0.95,
            scaleMultiplier: 1.18,
            mechanism: {
              fa: "قطع جریان خون شریانی ← ایسکمی و گانگرن حلقه روده مختنق.",
              en: "Arterial strangulation → acute ischemic necrosis of herniated bowel.",
            },
          },
        },
      },
    ],
  },

  // ==========================================
  // RENAL (2)
  // ==========================================
  "kidney-stones": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: سنگ غیرانسدادی لگنچه کلیه", en: "Stage 1: Non-Obstructive Renal Pelvic Calculus" },
        summary: {
          fa: "تشکیل کریستال اگزالات کلسیم یا اسید اوریک درون کالیس و لگنچه کلیه با هماچوری میکروسکوپی.",
          en: "Calcium oxalate or uric acid stone forms in renal calyces/pelvis with microscopic hematuria.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: گیرکردن سنگ در حالب (کولیک رنال حاد)", en: "Stage 2: Ureteral Impaction & Hydroureter (Acute Renal Colic)" },
        summary: {
          fa: "اسپاسم شدید حالب و اتساع بخش بالادست حالب (هیدرویورتر) همراه با درد شدید پهلو با انتشار به کشاله ران.",
          en: "Ureteral stone impaction triggers severe flank-to-groin colic and proximal hydroureter.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: هیدرونفروز انسدادی + تحریک مثانه", en: "Stage 3: Obstructive Hydronephrosis & Bladder Irritation" },
        summary: {
          fa: "پس‌زدگی ادرار به کلیه (تورم و کشیدگی کپسول کلیه) و سوزش/تکرر ادرار در صورت نزدیک‌شدن سنگ به مثانه.",
          en: "Retrograde urinary pressure causes hydronephrotic renal swelling and distal bladder trigone irritation.",
        },
      },
    ],
    organEffects: [
      {
        fa: "حالب‌ها (محل گیرکردن سنگ و هیدرویورتر)",
        en: "Ureters (Impaction & Hydroureter)",
        male: ["ureter_l", "ureter_r"],
        female: ["ureter_l", "ureter_r"],
        role: "primary",
        byStage: {
          2: {
            kind: "stone",
            severity: 0.86,
            scaleMultiplier: 1.24,
            mechanism: {
              fa: "گیرکردن سنگ در تنگی‌های آناتومیک حالب ← اتساع بالادست (هیدرویورتر +۲۴٪).",
              en: "Stone impaction at anatomic ureteral narrowings → proximal hydroureter (+24%).",
            },
          },
          3: {
            kind: "stone",
            severity: 0.94,
            scaleMultiplier: 1.32,
            mechanism: {
              fa: "انسداد شدید حالب (+۳۲٪ اتساع) با خطر عفونت ادراری انسدادی (پیونفروز).",
              en: "Severe ureteral obstruction (+32% dilation) risking obstructive urosepsis.",
            },
          },
        },
      },
      {
        fa: "کلیه‌ها (هیدرونفروز و کشیدگی کپسول)",
        en: "Kidneys (Hydronephrosis & Capsular Stretch)",
        male: ["kidney_l", "kidney_r"],
        female: ["fibrous_capsule_of_kidney_l", "hilum_of_kidney_l", "fibrous_capsule_of_kidney_r", "hilum_of_kidney_r"],
        role: "secondary_mechanical",
        byStage: {
          1: {
            kind: "stone",
            severity: 0.54,
            surfacePattern: "granular",
            mechanism: {
              fa: "سنگ درون سیستم کالیسی و لگنچه کلیه.",
              en: "Intraluminal renal calyceal/pelvic stone.",
            },
          },
          2: {
            kind: "effusion",
            severity: 0.72,
            scaleMultiplier: 1.1,
            surfacePattern: "edematous",
            mechanism: {
              fa: "افزایش فشار لگنچه و شروع هیدرونفروز (+۱۰٪) با کشیدگی کپسول کلیه.",
              en: "Rising pelvic pressure initiating hydronephrosis (+10%) and capsular stretch pain.",
            },
          },
          3: {
            kind: "effusion",
            severity: 0.88,
            scaleMultiplier: 1.18,
            surfacePattern: "edematous",
            mechanism: {
              fa: "هیدرونفروز واضح (+۱۸٪) و افت عملکرد فیلتراسیون کلیه درگیر.",
              en: "Marked obstructive hydronephrosis (+18%) impairing ipsilateral GFR.",
            },
          },
        },
      },
      {
        fa: "مثانه (تحریک مثلث مثانه)",
        en: "Urinary Bladder (Trigone Irritation)",
        male: ["urinary_bladder"],
        female: ["trigone_of_bladder"],
        role: "secondary_mechanical",
        byStage: {
          3: {
            kind: "inflammation",
            severity: 0.58,
            mechanism: {
              fa: "تحریک اتصال حالب به مثانه (UVJ) ← تکرر و سوزش ادرار.",
              en: "Distal UVJ stone irritation causing urinary urgency and dysuria.",
            },
          },
        },
      },
    ],
  },

  "chronic-kidney-disease": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: CKD اولیه (G1-G2) — فیبروز خفیف قشر", en: "Stage 1: Early CKD (G1–G2) — Mild Cortical Fibrosis" },
        summary: {
          fa: "تخریب تدریجی نفرون‌ها، پروتئینوری و شروع گلومرولواسکلروز در قشر کلیه‌ها.",
          en: "Progressive nephron loss, albuminuria, and early cortical glomerulosclerosis.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: CKD متوسط تا شدید (G3-G4) — چروکیدگی کلیه‌ها", en: "Stage 2: Moderate-Severe CKD (G3–G4) — Bilateral Renal Atrophy" },
        summary: {
          fa: "کاهش محسوس حجم هر دو کلیه، سطح گرانولار فیبروتیک و افزایش فشار خون رنال.",
          en: "Bilateral contracted granular kidneys with declining GFR and secondary renal hypertension.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: نارسایی انتهایی (ESRD — G5) + هیپرتروفی بطن چپ", en: "Stage 3: End-Stage Renal Disease (G5) + Hypertensive LVH" },
        summary: {
          fa: "کلیه‌های بسیار کوچک و فیبروتیک (-۲۲٪) همراه با هیپرتروفی بطن چپ ناشی از هیپرتانسیون و اضافه بار حجمی.",
          en: "Severely contracted end-stage kidneys (-22%) with secondary hypertensive/volume-overload LV hypertrophy.",
        },
      },
    ],
    organEffects: [
      {
        fa: "کلیه‌های چپ و راست (آتروفی و فیبروز قشر)",
        en: "Left & Right Kidneys (Cortical Fibrosis & Shrinkage)",
        male: ["kidney_l", "kidney_r"],
        female: ["renal_cortex_l", "renal_cortex_r"],
        role: "primary",
        byStage: {
          1: {
            kind: "fibrosis",
            severity: 0.48,
            scaleMultiplier: 0.96,
            surfacePattern: "granular",
            mechanism: {
              fa: "گلومرولواسکلروز و فیبروز بینابینی اولیه قشر کلیه (-۴٪).",
              en: "Early glomerulosclerosis and interstitial cortical fibrosis (-4%).",
            },
          },
          2: {
            kind: "fibrosis",
            severity: 0.78,
            scaleMultiplier: 0.87,
            surfacePattern: "granular",
            mechanism: {
              fa: "نازک‌شدن قشر و چروکیدگی دوطرفه کلیه‌ها (-۱۳٪) با نمای سطحی گرانولار.",
              en: "Cortical thinning and bilateral renal shrinkage (-13%) with finely granular surface.",
            },
          },
          3: {
            kind: "fibrosis",
            severity: 0.95,
            scaleMultiplier: 0.78,
            surfacePattern: "nodular",
            mechanism: {
              fa: "کلیه‌های چروکیده مرحله نهایی ESRD (-۲۲٪) با جایگزینی وسیع نفرون‌ها توسط بافت اسکار.",
              en: "Severely contracted end-stage kidneys (-22%) with diffuse fibrotic scarring.",
            },
          },
        },
      },
      {
        fa: "بطن چپ (هیپرتروفی ناشی از فشار خون رنال)",
        en: "Left Ventricle (Uremic/Hypertensive LVH)",
        male: ["left_ventricle"],
        female: [],
        role: "systemic",
        byStage: {
          2: {
            kind: "hypertrophy",
            severity: 0.54,
            scaleMultiplier: 1.08,
            mechanism: {
              fa: "احتباس سدیم و فعال‌سازی RAAS ← افزایش فشار خون و شروع هیپرتروفی بطن چپ (+۸٪).",
              en: "Sodium retention and RAAS activation → hypertension and early LVH (+8%).",
            },
          },
          3: {
            kind: "hypertrophy",
            severity: 0.82,
            scaleMultiplier: 1.16,
            mechanism: {
              fa: "هیپرتروفی بارز بطن چپ (+۱۶٪) و خطر بالای بیماری قلبی-عروقی در ESRD.",
              en: "Pronounced hypertensive/volume-overload LVH (+16%) — leading cause of mortality in ESRD.",
            },
          },
        },
      },
    ],
  },

  // ==========================================
  // ENDOCRINE (2)
  // ==========================================
  "hashimotos-thyroiditis": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: ارتشاح لنفوسیتی و گواتر بدون درد اولیه", en: "Stage 1: Lymphocytic Infiltration & Painless Goiter" },
        summary: {
          fa: "تخریب خودایمنی فولیکول‌ها با آنتی‌بادی Anti-TPO و بزرگی متقارن و لاستیکی غده تیروئید.",
          en: "Autoimmune lymphocytic infiltration causing painless diffuse rubbery thyroid enlargement.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: فیبروز ندولار پیش‌رونده و کم‌کاری بالینی", en: "Stage 2: Progressive Fibrosis & Overt Hypothyroidism" },
        summary: {
          fa: "جایگزینی فولیکول‌های تیروئید با بافت فیبروتیک، افت T4 آزاد و افزایش TSH.",
          en: "Progressive fibrous replacement of follicles leading to overt hypothyroidism.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: آتروفی فیبروتیک تیروئید + کاهش عملکرد قلبی", en: "Stage 3: Atrophic Fibrotic Thyroid & Hypometabolic Cardiac Depression" },
        summary: {
          fa: "چروکیدگی دیررس تیروئید همراه با برادیکاردی، کاهش انقباض بطن چپ و خطر افیوژن پریکارد.",
          en: "Late-stage atrophic thyroid accompanied by bradycardia and depressed LV contractility.",
        },
      },
    ],
    organEffects: [
      {
        fa: "غده تیروئید",
        en: "Thyroid Gland",
        male: ["thyroid_gland"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "inflammation",
            severity: 0.62,
            scaleMultiplier: 1.24,
            surfacePattern: "granular",
            mechanism: {
              fa: "ارتشاح لنفوسیتی و مراکز ژرمینال ← گواتر منتشر بدون درد (+۲۴٪).",
              en: "Dense lymphocytic infiltration with germinal centers → painless goiter (+24%).",
            },
          },
          2: {
            kind: "fibrosis",
            severity: 0.78,
            scaleMultiplier: 1.08,
            surfacePattern: "nodular",
            mechanism: {
              fa: "فیبروز پیش‌رونده و نمای ندولار-لاستیکی تیروئید.",
              en: "Progressive fibrotic remodeling with firm nodular texture.",
            },
          },
          3: {
            kind: "atrophy",
            severity: 0.9,
            scaleMultiplier: 0.82,
            surfacePattern: "nodular",
            mechanism: {
              fa: "آتروفی دیررس و چروکیدگی فیبروتیک تیروئید (-۱۸٪) با کم‌کاری شدید.",
              en: "Late atrophic fibrotic shrinkage (-18%) with severe hypothyroidism.",
            },
          },
        },
      },
      {
        fa: "بطن چپ (کاهش متابولیسم و برادیکاردی)",
        en: "Left Ventricle (Hypometabolic Bradycardia)",
        male: ["left_ventricle"],
        female: [],
        role: "systemic",
        byStage: {
          3: {
            kind: "effusion",
            severity: 0.56,
            scaleMultiplier: 0.96,
            mechanism: {
              fa: "کمبود هورمون تیروئید ← برادیکاردی، کاهش برون‌ده قلبی و تمایل به افیوژن میکزدمی.",
              en: "Thyroid hormone deficiency → bradycardia, low contractility, and myxedematous effusion tendency.",
            },
          },
        },
      },
    ],
  },

  "graves-disease": {
    stages: [
      {
        stage: 1,
        label: { fa: "مرحله ۱: گواتر سمی منتشر خفیف", en: "Stage 1: Mild Diffuse Toxic Goiter" },
        summary: {
          fa: "تحریک گیرنده TSH توسط آنتی‌بادی TSI ← هیپرپلازی پرخون و بزرگی یکنواخت تیروئید.",
          en: "TSI antibodies stimulate TSH receptors, causing hypervascular diffuse thyroid hyperplasia.",
        },
      },
      {
        stage: 2,
        label: { fa: "مرحله ۲: تیروتوکسیکوز بارز + وضعیت هیپردینامیک قلب", en: "Stage 2: Overt Thyrotoxicosis & Hyperdynamic Circulation" },
        summary: {
          fa: "گواتر بزرگ پرعروق همراه با تاکی‌کاردی، افزایش برون‌ده قلبی و شروع هیپرتروفی بطن چپ.",
          en: "Prominent hypervascular goiter driving tachycardia and high-output LV remodeling.",
        },
      },
      {
        stage: 3,
        label: { fa: "مرحله ۳: بحران تیروئیدی + کاردیومیوپاتی پرکار و افتالموپاتی", en: "Stage 3: Thyroid Storm + High-Output LVH & Graves Ophthalmopathy" },
        summary: {
          fa: "تیروئید بسیار متورم، افزایش شدید بار بطن چپ (خطر AF/نارسایی) و درگیری التهابی ساختارهای چشم.",
          en: "Marked goiter, high-output cardiac strain (AF/HF risk), and retro-orbital/ocular involvement.",
        },
      },
    ],
    organEffects: [
      {
        fa: "غده تیروئید (گواتر پرعروق منتشر)",
        en: "Thyroid Gland (Diffuse Hypervascular Goiter)",
        male: ["thyroid_gland"],
        female: [],
        role: "primary",
        byStage: {
          1: {
            kind: "hypertrophy",
            severity: 0.56,
            scaleMultiplier: 1.2,
            mechanism: {
              fa: "هیپرپلازی منتشر فولیکول‌ها در پاسخ به TSI (+۲۰٪).",
              en: "Diffuse follicular hyperplasia driven by TSI (+20%).",
            },
          },
          2: {
            kind: "hypertrophy",
            severity: 0.8,
            scaleMultiplier: 1.36,
            mechanism: {
              fa: "گواتر منتشر بزرگ و پرخون (+۳۶٪) با بروئی سمعی روی غده.",
              en: "Enlarged hypervascular diffuse goiter (+36%) with audible thyroid bruit.",
            },
          },
          3: {
            kind: "hypertrophy",
            severity: 0.94,
            scaleMultiplier: 1.48,
            mechanism: {
              fa: "هیپرپلازی شدید تیروتوکسیک (+۴۸٪) در طوفان تیروئیدی.",
              en: "Severe thyrotoxic glandular hypertrophy (+48%) in thyroid storm.",
            },
          },
        },
      },
      {
        fa: "بطن چپ (گردش خون هیپردینامیک)",
        en: "Left Ventricle (High-Output Strain)",
        male: ["left_ventricle"],
        female: [],
        role: "systemic",
        byStage: {
          2: {
            kind: "hypertrophy",
            severity: 0.58,
            scaleMultiplier: 1.09,
            mechanism: {
              fa: "افزایش گیرنده‌های بتاآدرنرژیک ← تاکی‌کاردی و هیپرتروفی هیپردینامیک بطن چپ (+۹٪).",
              en: "Beta-adrenergic upregulation → tachycardia and hyperdynamic LVH (+9%).",
            },
          },
          3: {
            kind: "hypertrophy",
            severity: 0.84,
            scaleMultiplier: 1.16,
            mechanism: {
              fa: "نارسایی قلبی با برون‌ده بالا (+۱۶٪) و استعداد شدید به فیبریلاسیون دهلیزی.",
              en: "High-output cardiac strain (+16%) with high risk of thyrotoxic AF.",
            },
          },
        },
      },
      {
        fa: "چشم‌ها (افتالموپاتی گریوز)",
        en: "Eyes (Graves Orbitopathy)",
        male: ["anterior_segment_of_eyeball_l", "anterior_segment_of_eyeball_r"],
        female: [],
        role: "systemic",
        byStage: {
          3: {
            kind: "inflammation",
            severity: 0.72,
            scaleMultiplier: 1.1,
            surfacePattern: "edematous",
            mechanism: {
              fa: "تجمع گلیکوزآمینوگلیکان و ادم خلف‌کره‌ای ← اگزوفتالمی و درگیری چشمی گریوز.",
              en: "Retro-orbital GAG deposition and edema driving Graves exophthalmos.",
            },
          },
        },
      },
    ],
  },
};
