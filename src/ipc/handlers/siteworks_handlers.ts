import { dialog } from "electron";
import fs from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { db } from "../../db";
import { apps } from "../../db/schema";
import { getDyadAppPath } from "../../paths/paths";
import { simpleSpawn } from "../utils/simpleSpawn";
import { createTypedHandler } from "./base";
import { siteworksContracts } from "../types/siteworks";
import { DyadError, DyadErrorKind } from "@/errors/dyad_error";
import {
  PLESK_HTACCESS,
  pleskExportFolderName,
  pleskInstructions,
} from "@/siteworks/quick_site";
import { townFrom } from "@/siteworks/industry";
import { researchCompetitors } from "@/siteworks/research";
import { aggregate, type LayoutNorms } from "@/siteworks/benchmark";
import { probeLayout } from "@/siteworks/layout_probe";

/** Static build output folders, in the order common app templates use them. */
const BUILD_DIRS = ["dist", "out", "build"];

async function findBuildDir(appPath: string): Promise<string | null> {
  for (const dir of BUILD_DIRS) {
    const full = path.join(appPath, dir);
    try {
      await fs.access(path.join(full, "index.html"));
      return full;
    } catch {
      // try the next one
    }
  }
  return null;
}

export function registerSiteworksHandlers() {
  createTypedHandler(
    siteworksContracts.researchIndustry,
    async (_, { industry, address, services }) => {
      const found = await researchCompetitors(
        industry,
        townFrom(address),
        services,
        { delayMs: 800 },
      );
      const layouts: LayoutNorms[] = [];
      for (const url of found.sources) {
        const norms = await probeLayout(url);
        if (norms) layouts.push(norms);
      }
      return {
        sources: found.sources,
        patterns: aggregate(found.pages, layouts),
      };
    },
  );

  createTypedHandler(
    siteworksContracts.exportForPlesk,
    async (_, { appId }) => {
      const app = await db.query.apps.findFirst({ where: eq(apps.id, appId) });
      if (!app) throw new DyadError("App not found", DyadErrorKind.NotFound);
      const appPath = getDyadAppPath(app.path);

      const pick = await dialog.showOpenDialog({
        title: "Choose where to save the Plesk export",
        properties: ["openDirectory", "createDirectory"],
      });
      if (pick.canceled || !pick.filePaths[0]) return { path: null };

      await simpleSpawn({
        command: "npm run build",
        cwd: appPath,
        successMessage: "App built for Plesk",
        errorPrefix: "Failed to build app",
      });
      const buildDir = await findBuildDir(appPath);
      if (!buildDir) {
        throw new DyadError(
          "This app doesn't build to a static site (no index.html in dist, out or build), so it can't be hosted on Plesk as files.",
          DyadErrorKind.Precondition,
        );
      }

      const target = path.join(
        pick.filePaths[0],
        pleskExportFolderName(app.name),
      );
      const httpdocs = path.join(target, "httpdocs");
      await fs.mkdir(target, { recursive: true });
      await fs.cp(buildDir, httpdocs, { recursive: true });
      await fs.writeFile(path.join(httpdocs, ".htaccess"), PLESK_HTACCESS);
      await fs.writeFile(
        path.join(target, "PLESK-DEPLOY.md"),
        pleskInstructions(app.name),
      );
      return { path: target };
    },
  );
}
