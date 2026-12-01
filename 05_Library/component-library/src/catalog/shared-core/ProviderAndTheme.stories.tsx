import {
  Button,
  Card,
  CardHeader,
  CardPreview,
  Link,
  makeStyles,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Title3,
  tokens,
} from "@fluentui/react-components";
import { Add20Regular } from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import "../../../.storybook/test-bridges";
import { PageHeader } from "../../components/layout/PageHeader";
import { ColorRoles } from "./ColorRoles";

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXL,
    maxWidth: "1120px",
  },
  section: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
  },
  code: {
    margin: 0,
    padding: tokens.spacingHorizontalL,
    overflowX: "auto",
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    background: "var(--color-surface)",
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalS,
  },
});

const profileExample = `import { WorkspaceProvider } from "@design-agency/component-library";
import { profile } from "@design-agency/component-library/<system>";

// Without a profile: neutral Shared Core, light or dark.
<WorkspaceProvider mode="system">{app}</WorkspaceProvider>

// Inside a product: its profile. Dark applies only if the profile has one.
<WorkspaceProvider profile={profile} mode="system">{app}</WorkspaceProvider>`;

function FoundationCanvas() {
  const styles = useStyles();

  return (
    <div className={styles.root}>
      <PageHeader
        eyebrow="Shared Core"
        title="Provider and theme"
        caption="WorkspaceProvider renders the neutral Master Present profile in light and dark mode. A product system passes its own design profile: its light theme, an optional dark theme and optional Fluent style hooks. Shared Core never imports a product."
        secondary={
          <Link href="/?path=/story/workspace-overview-system-registry--overview">
            Product systems built on Shared Core
          </Link>
        }
      />

      <section className={styles.section} aria-labelledby="provider-design-profiles">
        <Title3 as="h2" id="provider-design-profiles">
          Design profiles
        </Title3>
        <pre className={styles.code}>
          <code>{profileExample}</code>
        </pre>
      </section>

      <section className={styles.section} aria-labelledby="provider-color-roles">
        <Title3 as="h2" id="provider-color-roles">
          Color roles
        </Title3>
        <ColorRoles />
      </section>

      <section className={styles.section} aria-labelledby="provider-fluent-controls">
        <Title3 as="h2" id="provider-fluent-controls">
          Fluent controls
        </Title3>
        <div className={styles.actions}>
          <Button appearance="primary" icon={<Add20Regular />}>
            Primary action
          </Button>
          <Button appearance="secondary">Secondary action</Button>
          <Button appearance="subtle">Quiet action</Button>
          <Button disabled>Disabled action</Button>
        </div>
      </section>

      <Card>
        <CardHeader
          header={<strong>Component recipe</strong>}
          description="Compose published Fluent primitives with workspace tokens."
        />
        <CardPreview>
          <p style={{ margin: 0, padding: tokens.spacingVerticalM }}>
            Project stories should wrap the real provider and expose the states
            users must understand, operate and recover from.
          </p>
        </CardPreview>
      </Card>
    </div>
  );
}

const meta = {
  title: "Shared Core/Core contracts/Theme and provider",
  component: FoundationCanvas,
  parameters: {
    layout: "padded",
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof FoundationCanvas>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {};

export const ColorModeFollowsProvider: Story = {
  name: "Color mode reaches portals",
  parameters: {
    // Fluent Tabster focus-trap dummies are aria-hidden by design.
    a11y: { test: "error", context: { exclude: [["[data-tabster-dummy]"]] } },
  },
  render: () => (
    <Menu>
      <MenuTrigger disableButtonEnhancement>
        <Button>Open menu</Button>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          <MenuItem>Rendered in a portal</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  ),
  play: async ({ canvas, canvasElement }) => {
    const expected = globalThis.__workspaceColorMode ?? "light";
    const root = canvasElement.querySelector<HTMLElement>("[data-color-mode]");
    await expect(root?.dataset.colorMode).toBe(expected);
    await userEvent.click(canvas.getByRole("button", { name: "Open menu" }));
    const item = await within(canvasElement.ownerDocument.body).findByRole("menuitem", {
      name: "Rendered in a portal",
    });
    // The portal is outside the story root, so its surface proves the theme
    // palette (not the viewer's OS setting) reached it.
    const surface = getComputedStyle(item).getPropertyValue("--color-surface").trim();
    await expect(surface).toBe(expected === "dark" ? "#111111" : "#ffffff");
  },
};
