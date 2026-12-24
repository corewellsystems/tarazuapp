import { Scan } from "./scan";
import { Sheet } from "./sheet";

/** Opens the camera for one barcode and closes by itself. */
export function ScanSheet({ open, title, onCode, onClose }: { open: boolean; title: string; onCode: (code: string) => void; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <Scan
        onCode={(code) => {
          onCode(code);
          onClose();
        }}
      />
    </Sheet>
  );
}
