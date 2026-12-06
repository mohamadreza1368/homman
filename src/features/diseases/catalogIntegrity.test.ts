import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SURGICAL_SPACES_CATALOG } from "@/features/anatomy/surgicalSpacesCatalog";
import { diseases } from "./catalog";

const FEMALE_ONLY_DISEASE_IDS = new Set([
  "ovarian-cysts-and-tumors",
  "uterine-fibroids",
  "ectopic-pregnancy",
]);

describe("disease catalog integrity against manifest.json", () => {
  const manifestPath = path.resolve(process.cwd(), "public/anatomy/manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
    organs: Array<{ organ_id: string }>;
  };
  const validOrganIds = new Set(manifest.organs.map((o) => o.organ_id));
  const validSpaceIds = new Set(SURGICAL_SPACES_CATALOG.map((s) => s.id));

  it("maps every male organ_id in catalog.ts to an existing manifest organ", () => {
    const invalid: string[] = [];
    for (const disease of diseases) {
      for (const site of disease.sites) {
        for (const id of site.male) {
          if (!validOrganIds.has(id)) {
            invalid.push(`${disease.id}:${id}`);
          }
        }
      }
    }
    expect(invalid).toEqual([]);
  });

  it("provides clinical symptoms, regional effects, diagnostic criteria, and 3D sites for all non-female-only diseases", () => {
    for (const disease of diseases) {
      if (FEMALE_ONLY_DISEASE_IDS.has(disease.id)) continue;

      const maleIds = disease.sites.flatMap((s) => s.male);
      expect(maleIds.length, `${disease.id} should map at least one male organ`).toBeGreaterThan(0);
      expect(disease.symptoms?.fa.length, `${disease.id} missing fa symptoms`).toBeGreaterThan(0);
      expect(disease.symptoms?.en.length, `${disease.id} missing en symptoms`).toBeGreaterThan(0);
      expect(disease.regionalEffects?.fa, `${disease.id} missing regionalEffects`).toBeTruthy();
      expect(disease.diagnosticCriteria?.fa, `${disease.id} missing diagnosticCriteria`).toBeTruthy();
      expect(disease.pathologyVisual, `${disease.id} missing pathologyVisual`).toBeDefined();

      if (disease.linkedSurgicalSpaceId) {
        expect(
          validSpaceIds.has(disease.linkedSurgicalSpaceId),
          `${disease.id} references unknown surgical space ${disease.linkedSurgicalSpaceId}`,
        ).toBe(true);
      }
    }
  });
});
