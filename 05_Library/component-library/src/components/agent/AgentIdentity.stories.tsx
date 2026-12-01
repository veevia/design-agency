import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  AgentIdChip,
  AgentProductMark,
  AgentThinkingIndicator,
  AssistantHeader,
  SensitivityIndicator,
} from "./AgentIdentity";

function AgentIdentityGallery() {
  return (
    <div style={{ display: "grid", gap: 24, minWidth: 320, maxWidth: 720 }}>
      <AssistantHeader sensitive onInfo={fn()} />
      <AgentProductMark label="Agent mark" />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <AgentIdChip id="AGT-11" />
        <AgentIdChip id="AGT-14" />
        <SensitivityIndicator />
      </div>
      <AgentThinkingIndicator />
    </div>
  );
}

const meta = {
  title: "Shared Core/Components/AI and provenance/Agent identity and sensitivity marks",
  component: AgentIdentityGallery,
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof AgentIdentityGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gallery: Story = {};
