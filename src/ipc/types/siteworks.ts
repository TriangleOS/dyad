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
});
export const ResearchIndustryResultSchema = z.object({
  source: z.string().nullable(),
  pages: z.array(z.string()),
  headings: z.array(z.string()),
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
