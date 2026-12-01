"use client";

import { FluentProvider } from "@fluentui/react-components";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { sharedCoreProfile, type DesignProfile } from "./design-profile";

export type WorkspaceThemeMode = "light" | "dark" | "system";

const DesignProfileContext = createContext<DesignProfile>(sharedCoreProfile);

/** The design profile in effect, so Shared Core can follow its state recipes. */
export function useDesignProfile(): DesignProfile {
  return useContext(DesignProfileContext);
}

/**
 * Applies a design profile and color mode to everything inside it, including
 * Fluent portals. Pass a product's `profile` from
 * `@design-agency/component-library/<system>`; the default is Shared Core.
 */
export function WorkspaceProvider({
  children,
  mode = "system",
  profile = sharedCoreProfile,
}: {
  children: ReactNode;
  mode?: WorkspaceThemeMode;
  profile?: DesignProfile;
}) {
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const dark =
    profile.dark !== undefined && (mode === "dark" || (mode === "system" && systemDark));
  const theme = dark && profile.dark ? profile.dark : profile.light;

  return (
    // Style hooks change which hooks Fluent components call, so a new profile
    // remounts the tree instead of re-rendering it.
    <FluentProvider
      key={profile.id}
      theme={theme}
      customStyleHooks_unstable={profile.customStyleHooks}
    >
      <DesignProfileContext.Provider value={profile}>
        <div
          className="workspace-story"
          data-design-profile={profile.id}
          data-color-mode={dark ? "dark" : "light"}
        >
          {children}
        </div>
      </DesignProfileContext.Provider>
    </FluentProvider>
  );
}
