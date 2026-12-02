import { z } from "zod";
import { defineContract, createClient } from "../contracts/core";

export const ExportForPleskParamsSchema = z.object({ appId: z.number() });
export const ExportForPleskResultSchema = z.object({
  /** Folder the export was written to, or null if the person cancelled. */
  path: z.string().nullable(),
});

export type ExportForPleskResult = z.infer<typeof ExportForPleskResultSchema>;

export const siteworksContracts = {
  exportForPlesk: defineContract({
    channel: "siteworks:export-for-plesk",
    input: ExportForPleskParamsSchema,
    output: ExportForPleskResultSchema,
  }),
} as const;

export const siteworksClient = createClient(siteworksContracts);
