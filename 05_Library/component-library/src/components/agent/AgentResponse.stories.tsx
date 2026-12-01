import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  AgentResponseChain,
  AssistantActions,
  AssistantUserBubble,
  SuggestionList,
} from "./AgentResponse";

function AgentResponseGallery() {
  return (
    <div style={{ display: "grid", gap: 24, maxWidth: 760 }}>
      <AssistantUserBubble>
        What changed, and which finding needs a human decision?
      </AssistantUserBubble>
      <AgentResponseChain
        events={[
          {
            actor: "agent",
            name: "Evidence mapper",
            agentId: "AGT-11",
            timestamp: "09:14",
            action: "Mapped three independent sources",
            detail:
              "One regulatory change, one supplier signal and one internal position.",
          },
          {
            actor: "agent",
            name: "Risk assessor",
            agentId: "AGT-14",
            timestamp: "09:15",
            action: "Flagged one market for human review",
            detail: "The proposal cites the governing evidence and its limits.",
          },
          {
            actor: "human",
            name: "Regulatory analyst",
            timestamp: "Pending",
            action: "Decide whether to open a case",
          },
        ]}
      />
      <SuggestionList
        suggestions={[
          "Show the governing citation",
          "Compare prior cases",
          "Draft the case rationale",
        ]}
        onSelect={fn()}
      />
      <AssistantActions
        onCopy={fn()}
        onShare={fn()}
        onLike={fn()}
        onDislike={fn()}
      />
    </div>
  );
}

const meta = {
  title: "Shared Core/Components/AI and provenance/Reasoning chain and follow-up chips",
  component: AgentResponseGallery,
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof AgentResponseGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gallery: Story = {};

export const AgentResponseChainLoading: Story = {
  name: "Response chain · Loading",
  render: () => (
    <AgentResponseChain
      events={[]}
      dataState="loading"
      dataStateDetails={{ loadingLabel: "Loading the agent reasoning chain" }}
    />
  ),
};

export const AgentResponseChainError: Story = {
  name: "Response chain · Error",
  render: () => (
    <AgentResponseChain
      events={[]}
      dataState="error"
      dataStateDetails={{
        errorTitle: "The reasoning chain could not be loaded",
        errorDescription:
          "The agent trace store did not respond. Try again; the answer itself is unchanged.",
        onRetry: fn(),
      }}
    />
  ),
};

export const AgentResponseChainEmpty: Story = {
  name: "Response chain · Empty",
  render: () => (
    <AgentResponseChain
      events={[]}
      dataState="empty"
      dataStateDetails={{
        emptyTitle: "No agent steps recorded",
        emptyDescription:
          "Ask a question about this case to see which agents worked on the answer.",
      }}
    />
  ),
};

export const SuggestionListLoading: Story = {
  name: "Suggestion list · Loading",
  render: () => (
    <SuggestionList
      suggestions={[]}
      onSelect={fn()}
      dataState="loading"
      dataStateDetails={{ loadingLabel: "Loading follow-up suggestions" }}
    />
  ),
};

export const SuggestionListError: Story = {
  name: "Suggestion list · Error",
  render: () => (
    <SuggestionList
      suggestions={[]}
      onSelect={fn()}
      dataState="error"
      dataStateDetails={{ errorTitle: "Follow-ups unavailable", onRetry: fn() }}
    />
  ),
};

export const SuggestionListEmpty: Story = {
  name: "Suggestion list · Empty",
  render: () => (
    <SuggestionList
      suggestions={[]}
      onSelect={fn()}
      dataState="empty"
      dataStateDetails={{ emptyTitle: "No follow-ups yet · ask about a case or signal" }}
    />
  ),
};
