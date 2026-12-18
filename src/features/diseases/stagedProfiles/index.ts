import { CARDIO_RESPIRATORY_PROFILES, type StagedPathologyProfile } from "./cardioRespiratory";
import { DIGESTIVE_RENAL_ENDOCRINE_PROFILES } from "./digestiveRenalEndocrine";
import { NEURO_SKELETAL_REPRODUCTIVE_PROFILES } from "./neuroSkeletalReproductive";

export type { StagedPathologyProfile };

/**
 * Complete registry of 3-stage multi-organ 3D pathology profiles for all curated diseases
 * (excluding `cirrhosis`, which is defined inline in `catalog.ts`).
 */
export const STAGED_PATHOLOGY_PROFILES: Record<string, StagedPathologyProfile> = {
  ...CARDIO_RESPIRATORY_PROFILES,
  ...DIGESTIVE_RENAL_ENDOCRINE_PROFILES,
  ...NEURO_SKELETAL_REPRODUCTIVE_PROFILES,
};
