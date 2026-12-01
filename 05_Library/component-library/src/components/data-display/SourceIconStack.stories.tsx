import {
  Document20Regular,
  Mail20Regular,
  PeopleTeam20Regular,
} from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SourceIconStack } from "./SourceIconStack";

const meta = {
  title: "Shared Core/Components/Tables and lists/Connected source icon stack",
  component: SourceIconStack,
  args: {
    items: [
      { id: "mail", label: "Mail", icon: <Mail20Regular /> },
      { id: "teams", label: "Teams", icon: <PeopleTeam20Regular /> },
      { id: "document", label: "Document", icon: <Document20Regular /> },
    ],
  },
  parameters: {
    a11y: { test: "error" },
  },
} satisfies Meta<typeof SourceIconStack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ConnectedSources: Story = {};

export const Loading: Story = {
  args: {
    dataState: "loading",
    dataStateDetails: { loadingLabel: "Checking connected sources" },
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    dataState: "error",
    dataStateDetails: {
      errorTitle: "Sources unavailable",
      onRetry: fn(),
    },
  },
};

export const Empty: Story = {
  args: {
    items: [],
    dataState: "empty",
    dataStateDetails: {
      emptyTitle: "No sources connected · connect Mail, Teams or files",
    },
  },
};
