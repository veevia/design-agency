import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import type {
  DataStateDetails,
  DataViewStatus,
} from "../feedback/DataStateView";
import { AssistantComposer } from "./AssistantComposer";
import { AssistantRail } from "./AssistantRail";
import {
  AgentResponseChain,
  AssistantActions,
  AssistantUserBubble,
} from "./AgentResponse";

function AssistantRailGallery({
  dataState,
  dataStateDetails,
}: {
  dataState?: DataViewStatus;
  dataStateDetails?: DataStateDetails;
}) {
  const [value, setValue] = useState("");
  return (
    <AssistantRail
      header={{ name: "Assistant", sensitive: true }}
      onClose={fn()}
      dataState={dataState}
      dataStateDetails={dataStateDetails}
      composer={
        <AssistantComposer
          value={value}
          onChange={setValue}
          onSubmit={fn()}
          compact
        />
      }
    >
      <div style={{ display: "grid", gap: 20 }}>
        <AssistantUserBubble>
          What changed, and which item waits for me?
        </AssistantUserBubble>
        <AgentResponseChain
          events={[
            {
              actor: "agent",
              name: "Signal mapper",
              agentId: "AGT-11",
              action: "Mapped the finding to the active case",
              detail: "The market response gate is waiting for a cited decision.",
            },
          ]}
        />
        <AssistantActions />
      </div>
    </AssistantRail>
  );
}

const meta = {
  title: "Shared Core/Components/AI and provenance/Assistant side rail",
  component: AssistantRailGallery,
  parameters: {
    layout: "fullscreen",
    a11y: { test: "error" },
  },
} satisfies Meta<typeof AssistantRailGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ResponsiveRail: Story = {};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: { loadingLabel: "Loading the conversation", skeletonRows: 4 },
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "The conversation could not be loaded",
      errorDescription: "The assistant did not respond. Try again; your draft question is kept.",
      onRetry: fn(),
    },
  },
};

export const Empty: Story = {
  args: {
    dataState: "empty",
    dataStateDetails: {
      emptyTitle: "No conversation yet",
      emptyDescription:
        "Ask what changed in this case or which decision waits for you. Answers cite their sources.",
    },
  },
};
