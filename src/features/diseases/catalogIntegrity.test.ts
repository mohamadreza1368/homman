import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SURGICAL_SPACES_CATALOG } from "@/features/anatomy/surgicalSpacesCatalog";
import { diseases, resolveDiseaseReviewMeta } from "./catalog";
import { DiseaseEntrySchema } from "./diseaseSchema";

const FEMALE_ONLY_DISEASE_IDS = new Set([
  "ovarian-cysts-and-tumors",
  "uterine-fibroids",
  "ectopic-pregnancy",
]);

describe("disease catalog integrity, Zod schema, and clinical review freshness", () => {
  const maleManifestPath = path.resolve(process.cwd(), "public/anatomy/manifest.json");
  const femaleManifestPath = path.resolve(process.cwd(), "public/anatomy/manifest_female.json");

  const maleManifest = JSON.parse(fs.readFileSync(maleManifestPath, "utf8")) as {
    organs: Array<{ organ_id: string }>;
  };
  const femaleManifest = JSON.parse(fs.readFileSync(femaleManifestPath, "utf8")) as {
    organs: Array<{ organ_id: string }>;
  };

  const validMaleOrganIds = new Set(maleManifest.organs.map((o) => o.organ_id));
  const validFemaleOrganIds = new Set(femaleManifest.organs.map((o) => o.organ_id));
  const validSpaceIds = new Set(SURGICAL_SPACES_CATALOG.map((s) => s.id));

  it("validates every disease entry against DiseaseEntrySchema (Zod)", () => {
    for (const disease of diseases) {
      const parsed = DiseaseEntrySchema.safeParse(disease);
      expect(parsed.success, `Zod validation failed for ${disease.id}: ${JSON.stringify(parsed.error?.issues)}`).toBe(
        true,
      );
    }
  });

  it("maps every male and female organ_id in catalog.ts to existing manifest organs", () => {
    const invalidMale: string[] = [];
    const invalidFemale: string[] = [];
    for (const disease of diseases) {
      for (const site of disease.sites) {
        for (const id of site.male) {
          if (!validMaleOrganIds.has(id)) {
            invalidMale.push(`${disease.id}:${id}`);
          }
        }
        for (const id of site.female) {
          if (!validFemaleOrganIds.has(id)) {
            invalidFemale.push(`${disease.id}:${id}`);
          }
        }
      }
      for (const eff of disease.organEffects ?? []) {
        for (const id of eff.male) {
          if (!validMaleOrganIds.has(id)) {
            invalidMale.push(`${disease.id}:organEffects:${id}`);
          }
        }
        for (const id of eff.female) {
          if (!validFemaleOrganIds.has(id)) {
            invalidFemale.push(`${disease.id}:organEffects:${id}`);
          }
        }
      }
    }
    expect(invalidMale).toEqual([]);
    expect(invalidFemale).toEqual([]);
  });

  it("provides 3-stage multi-organ pathology profiles for every single disease in catalog", () => {
    for (const disease of diseases) {
      expect(disease.stages?.length, `${disease.id} must define 3 clinical stages`).toBe(3);
      expect(disease.organEffects?.length, `${disease.id} must define organEffects`).toBeGreaterThan(0);
    }
  });

  it("provides full clinical metadata and non-stale (<24 months) review dates for all 44 diseases", () => {
    const referenceDate = new Date("2026-12-01T00:00:00Z");

    for (const disease of diseases) {
      if (FEMALE_ONLY_DISEASE_IDS.has(disease.id)) {
        const femaleIds = disease.sites.flatMap((s) => s.female);
        expect(femaleIds.length, `${disease.id} should map at least one female organ`).toBeGreaterThan(0);
      } else {
        const maleIds = disease.sites.flatMap((s) => s.male);
        expect(maleIds.length, `${disease.id} should map at least one male organ`).toBeGreaterThan(0);
      }

      expect(disease.symptoms?.fa.length, `${disease.id} missing fa symptoms`).toBeGreaterThan(0);
      expect(disease.symptoms?.en.length, `${disease.id} missing en symptoms`).toBeGreaterThan(0);
      expect(disease.regionalEffects?.fa, `${disease.id} missing regionalEffects`).toBeTruthy();
      expect(disease.diagnosticCriteria?.fa, `${disease.id} missing diagnosticCriteria`).toBeTruthy();
      expect(disease.pathologyVisual, `${disease.id} missing pathologyVisual`).toBeDefined();

      const review = resolveDiseaseReviewMeta(disease);
      const [yearStr, monthStr] = review.lastReviewed.split("-");
      const reviewedAt = new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1, 1));
      const monthsDiff =
        (referenceDate.getUTCFullYear() - reviewedAt.getUTCFullYear()) * 12 +
        (referenceDate.getUTCMonth() - reviewedAt.getUTCMonth());
      expect(monthsDiff, `${disease.id} review date ${review.lastReviewed} is older than 24 months`).toBeLessThanOrEqual(
        24,
      );

      if (disease.linkedSurgicalSpaceId) {
        expect(
          validSpaceIds.has(disease.linkedSurgicalSpaceId),
          `${disease.id} references unknown surgical space ${disease.linkedSurgicalSpaceId}`,
        ).toBe(true);
      }
    }
  });
});
