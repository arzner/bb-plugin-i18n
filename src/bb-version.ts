/**
 * bb's own version, for the issue the settings section prefills. Older bb
 * versions (the plugin supports bb from 0.39) lack the SDK call; there the
 * version stays unknown and the issue says so.
 */
import { useEffect, useRef, useState } from "react";
import { useSdk } from "@get-bb/plugin-sdk/app";

const HAS_SDK = typeof useSdk === "function";

/** `null` until bb answers, or while `enabled` is false. */
export function useBbVersion(enabled: boolean): string | null {
  // A constant per bundle, so the hooks run in the same order every render.
  const sdk = HAS_SDK ? useSdk() : null;
  // The section re-renders every second; the effect must not follow the SDK
  // object's identity.
  const system = useRef(sdk?.system);
  system.current = sdk?.system;
  const [version, setVersion] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || version !== null) return;
    const controller = new AbortController();
    // Wrapped, so a bb without the call rejects instead of throwing.
    Promise.resolve()
      .then(() => system.current?.version({ signal: controller.signal }))
      .then((result) => {
        if (!controller.signal.aborted && typeof result?.currentVersion === "string") {
          setVersion(result.currentVersion);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [enabled, version]);

  return version;
}
