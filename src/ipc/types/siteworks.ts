import { z } from "zod";
import { defineContract, createClient } from "../contracts/core";

export const ExportForPleskParamsSchema = z.object({ appId: z.number() });
export const ExportForPleskResultSchema = z.object({
  /** Folder the export was written to, or null if the person cancelled. */
  path: z.string().nullable(),
});

export const ResearchIndustryParamsSchema = z.object({
  industry: z.string().min(1).max(100),
  address: z.string().max(300),
  services: z.array(z.string().max(80)).max(20).default([]),
});
const LayoutNormsSchema = z.object({
  contentWidth: z.number(),
  bodyFontPx: z.number(),
  h1Px: z.number(),
  scaleRatio: z.number(),
  spacingUnit: z.number(),
  buttonRadius: z.number(),
  sectionCount: z.number(),
  stickyHeader: z.boolean(),
});
export const ResearchIndustryResultSchema = z.object({
  sources: z.array(z.string()),
  patterns: z.object({
    siteCount: z.number(),
    commonPages: z.array(z.string()),
    commonSections: z.array(z.string()),
    ctaKinds: z.array(z.string()),
    trustKinds: z.array(z.string()),
    schemaTypes: z.array(z.string()),
    avgTitleLength: z.number(),
    avgMetaLength: z.number(),
    avgWords: z.number(),
    gaps: z.array(z.string()),
    layout: LayoutNormsSchema.nullable(),
  }),
});

export type ExportForPleskResult = z.infer<typeof ExportForPleskResultSchema>;

export const siteworksContracts = {
  exportForPlesk: defineContract({
    channel: "siteworks:export-for-plesk",
    input: ExportForPleskParamsSchema,
    output: ExportForPleskResultSchema,
  }),
  researchIndustry: defineContract({
    channel: "siteworks:research-industry",
    input: ResearchIndustryParamsSchema,
    output: ResearchIndustryResultSchema,
  }),
} as const;

export const siteworksClient = createClient(siteworksContracts);
