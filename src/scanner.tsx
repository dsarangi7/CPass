import { useRef, useState } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";

import { File } from "expo-file-system";
import { Button, Note } from "./ui";
import { parseMRZ } from "./mrz";
export function Scanner({
  accept,
}: {
  accept: (v: ReturnType<typeof parseMRZ>) => void;
}) {
  const camera = useRef<CameraView>(null),
    [perm, request] = useCameraPermissions(),
    [busy, setBusy] = useState(false);
  if (!perm?.granted)
    return <Button label="Allow camera access" onPress={request} />;
  return (
    <>
      <Note>
        Fit both passport lines in the frame. Check every extracted value before
        saving.
      </Note>
      <CameraView ref={camera} style={{ height: 200 }} />
      <Button
        label={busy ? "Reading…" : "Read passport lines"}
        onPress={async () => {
          if (busy) return;
          setBusy(true);
          try {
            const { extractTextFromImage, isSupported } =
              await import("expo-text-extractor");
            if (!isSupported)
              throw Error("Scanning is unavailable. Use manual entry.");
            const photo = await camera.current?.takePictureAsync();
            if (!photo) throw Error("Try again or enter details manually.");
            try {
              accept(
                parseMRZ((await extractTextFromImage(photo.uri)).join("\n")),
              );
            } finally {
              new File(photo.uri).delete();
            }
          } finally {
            setBusy(false);
          }
        }}
      />
    </>
  );
}
