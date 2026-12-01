import {
  Controls,
  Description,
  Primary,
  Stories,
  Subtitle,
  Title,
  useOf,
} from "@storybook/addon-docs/blocks";
import registry from "../component-registry.json";

type RegistryEntry = (typeof registry.components)[number] & {
  uiCategory?: string;
  purpose?: string;
  fluentBase?: string;
  decision?: string;
};

const entries = registry.components as RegistryEntry[];

function resolveEntry(title: string, componentName?: string): RegistryEntry | undefined {
  if (componentName) {
    const byExport = entries.find(
      (item) => item.export === componentName || item.name === componentName,
    );
    if (byExport) return byExport;
  }
  const leaf = title.split("/").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ?? "";
  return entries.find(
    (item) => item.name.toLowerCase().replace(/[^a-z0-9]/g, "") === leaf,
  );
}

function inferLayer(title: string) {
  if (title.startsWith("Design Systems/ClientSystem/")) {
    return {
      systemLabel: "ClientSystem Design System",
      authorityLabel: "01_ClientSystem/_assets/DESIGN.md v2.4",
      accent: "#d6000a",
      softBg: "#fafafa",
    };
  }
  if (title.startsWith("Shared Core/")) {
    return {
      systemLabel: "Shared Core",
      authorityLabel: "Brand-neutral contract · Master Present 1.2.0",
      accent: "#1a1f26",
      softBg: "#f8f9fa",
    };
  }
  if (title.startsWith("Foundations/")) {
    return {
      systemLabel: "Fluent v9 Foundation",
      authorityLabel: "@fluentui/react-components · @fluentui/react-charts · @fluentui/react-icons",
      accent: "#0f6cbd",
      softBg: "#f5f8fc",
    };
  }
  return {
    systemLabel: "Workspace Catalog",
    authorityLabel: "Cross-system governance",
    accent: "#1a1f26",
    softBg: "#f8f9fa",
  };
}

export function StoryDocsPage() {
  const resolvedOf = useOf("meta", ["meta"]);
  const stories = resolvedOf.csfFile?.stories ?? {};
  const storyKeys = Object.keys(stories);
  const isSingleStory = storyKeys.length === 1;
  const prepared = resolvedOf.preparedMeta;
  const title = prepared?.title ?? "";
  const comp = prepared?.component as { displayName?: string; name?: string } | undefined;
  const componentName = comp?.displayName || comp?.name;
  const entry = resolveEntry(title, componentName);
  const layer = inferLayer(title);
  const segments = title.split("/");
  const categoryLabel =
    entry?.uiCategory ?? (segments.length >= 3 ? segments[segments.length - 2] : segments[0]);
  const pkgImport =
    entry?.systemId === "fieldOps"
      ? `import { ${entry.export} } from "@design-agency/component-library/fieldOps";`
      : entry
        ? `import { ${entry.export} } from "@design-agency/component-library";`
        : null;

  return (
    <>
      <Title />
      <Subtitle />

      <div
        className="sb-unstyled"
        style={{
          display: "grid",
          gap: "10px",
          margin: "12px 0 24px",
          padding: "14px 16px",
          border: "1px solid #e5e7eb",
          borderLeft: `3px solid ${layer.accent}`,
          borderRadius: "8px",
          background: layer.softBg,
          color: "#1a1f26",
          fontFamily: '"Segoe UI Variable Text", "Segoe UI", sans-serif',
          fontSize: "13px",
          lineHeight: 1.5,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
          <span
            style={{
              padding: "2px 8px",
              borderRadius: "999px",
              background: "#1a1f26",
              color: "#ffffff",
              fontSize: "12px",
              fontWeight: 600,
            }}
          >
            {layer.systemLabel}
          </span>
          {categoryLabel ? (
            <span
              style={{
                padding: "2px 8px",
                borderRadius: "999px",
                border: "1px solid #d1d5db",
                background: "#ffffff",
                color: "#393f47",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              Usage: {categoryLabel}
            </span>
          ) : null}
          <span style={{ color: "#4f5762", fontSize: "12px" }}>
            {storyKeys.length} {storyKeys.length === 1 ? "variation" : "variations & states"} ·{" "}
            {layer.authorityLabel}
          </span>
          {entry?.decision ? (
            <span
              style={{
                padding: "2px 8px",
                borderRadius: "999px",
                background: "#fef6da",
                color: "#7a5c00",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              Rule {entry.decision}
            </span>
          ) : null}
        </div>

        {entry?.purpose ? (
          <div>
            <strong style={{ color: "#1a1f26" }}>When to use: </strong>
            <span>{entry.purpose}</span>
          </div>
        ) : null}

        {entry?.fluentBase ? (
          <div style={{ color: "#393f47" }}>
            <strong style={{ color: "#1a1f26" }}>Fluent v9 connection: </strong>
            <span>{entry.fluentBase}</span>
            {entry.dataView ? (
              <span> · Includes Ready, Loading, Empty and Error states</span>
            ) : null}
          </div>
        ) : null}

        {pkgImport ? (
          <code
            style={{
              display: "block",
              padding: "6px 10px",
              borderRadius: "6px",
              border: "1px solid #e5e7eb",
              background: "#ffffff",
              fontFamily: '"Cascadia Code", "SF Mono", Menlo, monospace',
              fontSize: "12px",
              color: "#1a1f26",
              overflowX: "auto",
            }}
          >
            {pkgImport}
          </code>
        ) : null}
      </div>

      <Description of="meta" />
      {isSingleStory ? <Description of="story" /> : null}
      <Primary />
      <Controls />
      {isSingleStory ? null : <Stories title="Variations and interactive states" />}
    </>
  );
}
