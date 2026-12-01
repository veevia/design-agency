import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Avatar,
  Badge,
  Breadcrumb,
  BreadcrumbButton,
  BreadcrumbItem,
  Button,
  Card,
  Caption1,
  Checkbox,
  Field,
  Input,
  InteractionTag,
  InteractionTagPrimary,
  Link,
  makeStyles,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  MessageBar,
  MessageBarBody,
  ProgressBar,
  Radio,
  RadioGroup,
  Select,
  Spinner,
  Switch,
  Tab,
  TabList,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  TagGroup,
  Textarea,
  ToggleButton,
  tokens,
  Title3,
  Tooltip,
} from "@fluentui/react-components";
import {
  Add20Regular,
  MoreHorizontal20Regular,
} from "@fluentui/react-icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

type RecipeMode =
  | "actions"
  | "forms"
  | "navigation"
  | "notifications"
  | "cards"
  | "data";

const useStyles = makeStyles({
  stack: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalL,
    maxWidth: "860px",
  },
  row: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  card: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalXS,
    padding: tokens.spacingHorizontalL,
  },
  tabScroller: {
    maxWidth: "100%",
    overflowX: "auto",
  },
  muted: {
    color: "var(--color-ink-muted)",
  },
});

function FluentRecipes({ mode = "actions" }: { mode?: RecipeMode }) {
  const styles = useStyles();
  const [pinned, setPinned] = useState(true);

  if (mode === "forms") {
    return (
      <div className={styles.stack}>
        <Field label="Plant or market name" hint="Shown in queue filters and exports.">
          <Input placeholder="North Valley plant" />
        </Field>
        <Field
          label="Decision rationale"
          validationState="error"
          validationMessage="Enter what was checked before recording this decision."
        >
          <Textarea placeholder="Summarize the meter check" resize="vertical" />
        </Field>
        <Field
          label="Coverage note"
          validationState="warning"
          validationMessage="Two weekend shifts have manual log entries."
        >
          <Input defaultValue="Manual shift logs included" />
        </Field>
        <Field label="Operating region">
          <Select defaultValue="fr">
            <option value="fr">France</option>
            <option value="mx">Mexico</option>
          </Select>
        </Field>
        <Field label="Read-only source identifier">
          <Input readOnly defaultValue="SRC-METER-04" />
        </Field>
        <div className={styles.row}>
          <Checkbox label="Include closed cases" defaultChecked />
          <Checkbox label="Mixed group selection" checked="mixed" />
          <Checkbox label="Unavailable source" disabled />
        </div>
        <RadioGroup aria-label="Review mode" layout="horizontal" defaultValue="review">
          <Radio value="review" label="Needs review" />
          <Radio value="monitor" label="Monitor" />
          <Radio value="locked" label="Locked" disabled />
        </RadioGroup>
        <div className={styles.row}>
          <Switch label="Notify the case team" defaultChecked />
          <Switch label="External sharing disabled" disabled />
        </div>
      </div>
    );
  }

  if (mode === "navigation") {
    return (
      <div className={styles.stack}>
        <Breadcrumb aria-label="Breadcrumb">
          <BreadcrumbItem><BreadcrumbButton>Hub</BreadcrumbButton></BreadcrumbItem>
          <BreadcrumbItem><BreadcrumbButton>Cases</BreadcrumbButton></BreadcrumbItem>
          <BreadcrumbItem><BreadcrumbButton current>FR-UPF-038</BreadcrumbButton></BreadcrumbItem>
        </Breadcrumb>
        <TabList className={styles.tabScroller} defaultSelectedValue="all" aria-label="Queue views">
          <Tab value="all">All records</Tab>
          <Tab value="review">Needs review</Tab>
          <Tab value="released">Released</Tab>
          <Tab value="archived" disabled>Archived</Tab>
        </TabList>
        <Accordion collapsible defaultOpenItems={["why"]}>
          <AccordionItem value="why">
            <AccordionHeader>Why this signal matters</AccordionHeader>
            <AccordionPanel>It changes the governing evidence for one market.</AccordionPanel>
          </AccordionItem>
        </Accordion>
      </div>
    );
  }

  if (mode === "notifications") {
    return (
      <div className={styles.stack}>
        <MessageBar intent="info">
          <MessageBarBody>Scheduled source sync runs every 15 minutes.</MessageBarBody>
        </MessageBar>
        <MessageBar intent="warning">
          <MessageBarBody>Waiting for your review before any update is shared.</MessageBarBody>
        </MessageBar>
        <MessageBar intent="error">
          <MessageBarBody>Daily export did not respond. Saved drafts remain intact.</MessageBarBody>
        </MessageBar>
        <MessageBar intent="success">
          <MessageBarBody>Decision recorded in the case timeline.</MessageBarBody>
        </MessageBar>
        <div className={styles.row}>
          <Badge appearance="tint" color="informative">Observed</Badge>
          <Badge appearance="tint" color="success">Verified</Badge>
          <Badge appearance="tint" color="warning">Needs review</Badge>
          <Badge appearance="tint" color="danger">Needs action</Badge>
          <Badge appearance="tint" color="subtle">Neutral count · 12</Badge>
        </div>
        <TagGroup aria-label="Active filters">
          <InteractionTag value="water" appearance="brand">
            <InteractionTagPrimary>Water quality</InteractionTagPrimary>
          </InteractionTag>
          <InteractionTag value="july" appearance="outline">
            <InteractionTagPrimary>Jul 2026</InteractionTagPrimary>
          </InteractionTag>
        </TagGroup>
        <Field label="Ingestion progress (68%)">
          <ProgressBar value={0.68} />
        </Field>
        <div className={styles.row}>
          <Spinner size="tiny" label="Loading source rows" />
        </div>
      </div>
    );
  }

  if (mode === "cards") {
    return (
      <div className={styles.stack}>
        <Card className={styles.card} appearance="outline">
          <Title3 as="h3">Outline card surface</Title3>
          <Caption1 className={styles.muted}>
            Standard container for grouped controls, KPI summaries and form sections.
          </Caption1>
        </Card>
        <Card className={styles.card} appearance="subtle">
          <Title3 as="h3">Subtle recessed surface</Title3>
          <Caption1 className={styles.muted}>
            Secondary container for supporting metadata, notes or recessed metric tiles.
          </Caption1>
        </Card>
      </div>
    );
  }

  if (mode === "data") {
    return (
      <div className={styles.stack}>
        <div className={styles.row}>
          <Avatar name="Mona Kane" size={36} />
          <Badge appearance="tint" color="warning">Needs review</Badge>
          <Badge appearance="tint" color="success">Verified</Badge>
        </div>
        <Table aria-label="Fluent table">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Entity</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Owner</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>FR-UPF-038</TableCell>
              <TableCell>Needs review</TableCell>
              <TableCell>Mona Kane</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>MX-REG-014</TableCell>
              <TableCell>Verified</TableCell>
              <TableCell>Carlos Vega</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className={styles.stack}>
      <div className={styles.row}>
        <Button appearance="primary" icon={<Add20Regular />}>Record decision</Button>
        <Button appearance="secondary">Open case</Button>
        <Button appearance="outline">Download CSV</Button>
        <Button appearance="subtle">Clear filters</Button>
        <ToggleButton checked={pinned} onClick={() => setPinned((v) => !v)}>
          {pinned ? "Stop watching" : "Start watching"}
        </ToggleButton>
        <Button disabled>Unavailable</Button>
        <Tooltip content="Open more actions" relationship="label">
          <Menu>
            <MenuTrigger disableButtonEnhancement>
              <Button icon={<MoreHorizontal20Regular />} aria-label="Open more actions" />
            </MenuTrigger>
            <MenuPopover>
              <MenuList>
                <MenuItem>Open details</MenuItem>
                <MenuItem>Share case</MenuItem>
                <MenuItem>Archive record</MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>
        </Tooltip>
      </div>
      <div className={styles.row}>
        <Button size="small" appearance="secondary">Open small</Button>
        <Button size="medium" appearance="secondary">Open medium</Button>
        <Button size="large" appearance="secondary">Open large</Button>
        <Link href="https://react.fluentui.dev/" target="_blank" rel="noreferrer">
          Open upstream Fluent docs
        </Link>
      </div>
    </div>
  );
}

const meta = {
  title: "Foundations/UI controls by usage",
  component: FluentRecipes,
  parameters: {
    a11y: {
      test: "error",
      context: {
        exclude: [["[data-tabster-dummy]"]],
      },
    },
  },
} satisfies Meta<typeof FluentRecipes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Actions: Story = {
  name: "Buttons and actions",
  args: { mode: "actions" },
};
export const Forms: Story = {
  name: "Inputs and forms",
  args: { mode: "forms" },
};
export const Navigation: Story = {
  name: "Navigation and tabs",
  args: { mode: "navigation" },
};
export const Notifications: Story = {
  name: "Notifications and status",
  args: { mode: "notifications" },
};
export const Cards: Story = {
  name: "Cards and surfaces",
  args: { mode: "cards" },
};
export const DataDisplay: Story = {
  name: "Tables and records",
  args: { mode: "data" },
};
