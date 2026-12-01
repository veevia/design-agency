import { Button, useId } from "@fluentui/react-components";
import {
  ArchiveRegular,
  ArrowSyncRegular,
  SaveRegular,
} from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { ActionToaster, useActionToast } from "./ActionToaster";

const onRetry = fn();
// Fluent mirrors toast text into an aria-live region, so scope content checks to the toast itself.
const toastFor = (title: HTMLElement) => title.closest<HTMLElement>(".fui-Toast");
const onUndo = fn();

function ActionToasterDemo({ persistent = false }: { persistent?: boolean }) {
  const toasterId = useId("story-toaster");
  const notify = useActionToast(toasterId);
  const [archived, setArchived] = useState(false);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <ActionToaster toasterId={toasterId} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Button
          icon={<SaveRegular />}
          onClick={() =>
            notify({
              intent: "success",
              title: "View saved",
              description: "“Water stress by region” is now in your saved views.",
            })
          }
        >
          Save view
        </Button>
        <Button
          icon={<ArrowSyncRegular />}
          onClick={() =>
            notify({
              intent: "error",
              title: "Supplier sync failed",
              description: "The supplier directory did not respond. Your edits are kept.",
              actionLabel: "Try again",
              onAction: onRetry,
              // -1 keeps the toast until dismissed.
              timeout: persistent ? -1 : undefined,
            })
          }
        >
          Sync suppliers
        </Button>
        <Button
          icon={<ArchiveRegular />}
          disabledFocusable={archived}
          onClick={() => {
            if (archived) return;
            setArchived(true);
            notify({
              intent: "info",
              title: "3 findings archived",
              description: "They no longer appear in the open queue.",
              actionLabel: "Undo",
              onAction: () => {
                setArchived(false);
                onUndo();
              },
            });
          }}
        >
          Archive 3 findings
        </Button>
      </div>
      <p role="status" style={{ margin: 0 }}>
        {archived ? "3 findings archived." : "3 open findings in the queue."}
      </p>
    </div>
  );
}

function ReplaceByIdDemo() {
  const toasterId = useId("story-toaster");
  const notify = useActionToast(toasterId);

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <ActionToaster toasterId={toasterId} />
      <Button
        icon={<ArrowSyncRegular />}
        onClick={() =>
          notify({
            toastId: "supplier-sync",
            intent: "info",
            title: "Syncing suppliers",
            description: "Checking 48 supplier records.",
            timeout: -1,
          })
        }
      >
        Start sync
      </Button>
      <Button
        onClick={() =>
          notify({
            toastId: "supplier-sync",
            intent: "success",
            title: "Suppliers synced",
            description: "48 records are up to date.",
            timeout: -1,
          })
        }
      >
        Finish sync
      </Button>
      <Button
        icon={<SaveRegular />}
        onClick={() => {
          for (const region of ["North", "South"]) {
            notify({
              intent: "success",
              title: `${region} report exported`,
              description: "Saved to your downloads.",
              timeout: -1,
            });
          }
        }}
      >
        Export 2 reports
      </Button>
    </div>
  );
}

const meta = {
  title: "Shared Core/Components/Notifications and status/Action toast notification",
  component: ActionToasterDemo,
  parameters: {
    a11y: {
      test: "error",
      context: {
        exclude: [["[data-tabster-dummy]"]],
      },
    },
  },
} satisfies Meta<typeof ActionToasterDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Save view" }));
    await waitFor(() => expect(body.getByText("View saved")).toBeVisible());
    await expect(toastFor(body.getByText("View saved"))).toHaveTextContent(
      "is now in your saved views",
    );
    await userEvent.click(body.getByRole("button", { name: "Dismiss notification" }));
    await waitFor(() => expect(body.queryByText("View saved")).toBeNull());
  },
};

export const ErrorWithRetry: Story = {
  name: "Error with retry",
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Sync suppliers" }));
    await waitFor(() => expect(body.getByText("Supplier sync failed")).toBeVisible());
    await expect(toastFor(body.getByText("Supplier sync failed"))).toHaveTextContent(
      "Your edits are kept",
    );
    await userEvent.click(body.getByRole("button", { name: "Try again" }));
    await expect(onRetry).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(body.queryByText("Supplier sync failed")).toBeNull());
  },
};

export const Undo: Story = {
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Archive 3 findings" }));
    await waitFor(() => expect(body.getByText("3 findings archived")).toBeVisible());
    await expect(canvas.getByRole("status")).toHaveTextContent("3 findings archived.");
    await userEvent.click(body.getByRole("button", { name: "Undo" }));
    await expect(onUndo).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole("status")).toHaveTextContent("3 open findings in the queue.");
  },
};

export const VisibleToast: Story = {
  name: "Visible toast",
  // Screenshots fast-forward CSS animations, and Fluent runs the toast timer as
  // one, so a timed toast would dismiss mid-capture. This one persists.
  args: { persistent: true },
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole("button", { name: "Sync suppliers" }));
    await waitFor(() => expect(body.getByText("Supplier sync failed")).toBeVisible());
    // Left visible so the visual reference records the toast itself.
  },
};

export const ReplaceById: Story = {
  name: "Replace by id",
  render: () => <ReplaceByIdDemo />,
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const toasts = () => canvasElement.ownerDocument.querySelectorAll(".fui-Toast");

    await userEvent.click(canvas.getByRole("button", { name: "Start sync" }));
    await waitFor(() => expect(body.getByText("Syncing suppliers")).toBeVisible());
    await userEvent.click(canvas.getByRole("button", { name: "Finish sync" }));
    await waitFor(() => expect(body.getByText("Suppliers synced")).toBeVisible());
    await expect(body.queryByText("Syncing suppliers")).toBeNull();
    await expect(toasts()).toHaveLength(1);

    // Two toasts raised in the same tick must both appear.
    await userEvent.click(canvas.getByRole("button", { name: "Export 2 reports" }));
    await waitFor(() => expect(body.getByText("South report exported")).toBeVisible());
    await expect(body.getByText("North report exported")).toBeVisible();
    await expect(toasts()).toHaveLength(3);

    // Axe runs after the play function: let the toasts finish entering so it
    // reads their final colors, not a half-faded frame.
    await waitFor(() =>
      expect(
        canvasElement.ownerDocument
          .getAnimations()
          .filter(
            (animation) =>
              animation.playState === "running" && animation.effect?.getTiming().iterations !== Infinity,
          ),
      ).toHaveLength(0),
    );
  },
};
