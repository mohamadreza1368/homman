import { z } from "zod";
import { HeartRhythmIdSchema } from "@/lib/schemas";

const BilingualTextSchema = z.object({
  fa: z.string().min(2),
  en: z.string().min(2),
});

const BilingualListSchema = z.object({
  fa: z.array(z.string().min(2)).min(1),
  en: z.array(z.string().min(2)).min(1),
});

export const PathologyVisualKindSchema = z.enum([
  "ischemia",
  "inflammation",
  "fibrosis",
  "steatosis",
  "congestion",
  "dilation",
  "atrophy",
  "effusion",
  "hemorrhage",
  "stenosis",
  "demyelination",
  "stone",
  "hypertrophy",
]);

export const DiseaseStageSpecSchema = z.object({
  stage: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  label: BilingualTextSchema,
  summary: BilingualTextSchema,
});

export const DiseaseOrganStageEffectSchema = z.object({
  kind: PathologyVisualKindSchema,
  severity: z.number().min(0).max(1),
  scaleMultiplier: z.number().min(0.4).max(2.0).optional(),
  surfacePattern: z.enum(["smooth", "nodular", "granular", "edematous", "calcified"]).optional(),
  mechanism: BilingualTextSchema,
});

export const DiseaseOrganEffectSchema = z.object({
  fa: z.string().min(1),
  en: z.string().min(1),
  male: z.array(z.string().min(1)),
  female: z.array(z.string().min(1)),
  role: z.enum(["primary", "secondary_hemodynamic", "secondary_mechanical", "systemic"]),
  byStage: z.object({
    1: DiseaseOrganStageEffectSchema.optional(),
    2: DiseaseOrganStageEffectSchema.optional(),
    3: DiseaseOrganStageEffectSchema.optional(),
  }),
});

export const DiseaseSiteSchema = z.object({
  fa: z.string().min(1),
  en: z.string().min(1),
  male: z.array(z.string().min(1)),
  female: z.array(z.string().min(1)),
});

export const DiseaseEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  category: z.enum([
    "cardiovascular",
    "respiratory",
    "digestive",
    "renal",
    "nervous",
    "endocrine",
    "skeletal",
    "reproductive",
  ]),
  name: BilingualTextSchema,
  summary: BilingualTextSchema,
  effect: BilingualTextSchema,
  clinicalSigns: BilingualTextSchema.optional(),
  symptoms: BilingualListSchema.optional(),
  redFlags: BilingualTextSchema.optional(),
  diagnosticCriteria: BilingualTextSchema.optional(),
  regionalEffects: BilingualTextSchema.optional(),
  pathologyVisual: z
    .object({
      kind: PathologyVisualKindSchema,
      severity: z.number().min(0).max(1),
      rhythmId: HeartRhythmIdSchema.optional(),
    })
    .optional(),
  stages: z.array(DiseaseStageSpecSchema).min(2).max(3).optional(),
  organEffects: z.array(DiseaseOrganEffectSchema).min(1).optional(),
  linkedSurgicalSpaceId: z.string().min(1).optional(),
  linkedMicroAnatomy: z.enum(["nephron", "hepatic_lobule", "alveolus", "dental"]).optional(),
  linkedCardiacOverlay: z.boolean().optional(),
  lastReviewed: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),
  reviewedBy: z.string().min(3).optional(),
  aliases: z.array(z.string().min(1)).min(1),
  source: z.string().min(3),
  sites: z.array(DiseaseSiteSchema).min(1),
});
