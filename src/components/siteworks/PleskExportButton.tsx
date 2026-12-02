import { useState } from "react";
import { Server } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ipc } from "@/ipc/types";
import { showError, showSuccess } from "@/lib/toast";

/** Builds the app and writes a Plesk-ready folder with deployment instructions. */
export function PleskExportButton({ appId }: { appId: number }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="outline"
      className="cursor-pointer w-full py-5 flex justify-center items-center gap-2"
      size="lg"
      disabled={busy}
      data-testid="siteworks-export-plesk"
      onClick={async () => {
        setBusy(true);
        try {
          const { path } = await ipc.siteworks.exportForPlesk({ appId });
          if (path)
            showSuccess(
              `Exported for Plesk to ${path}. Hand PLESK-DEPLOY.md to the developer.`,
            );
        } catch (error) {
          showError(error);
        } finally {
          setBusy(false);
        }
      }}
    >
      {busy ? "Building for Plesk…" : "Export for Plesk"}
      <Server className="h-4 w-4" />
    </Button>
  );
}
