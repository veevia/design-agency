import {
  Link,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import { Open20Regular } from "@fluentui/react-icons";

const useStyles = makeStyles({
  root: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacingVerticalM,
    margin: 0,
  },
  header: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalM,
  },
  caption: {
    color: "var(--color-ink-secondary)",
    fontSize: tokens.fontSizeBase300,
  },
  frame: {
    width: "100%",
    border: `${tokens.strokeWidthThin} solid var(--color-line)`,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: "var(--color-surface)",
  },
});

export type HtmlPrototypeFrameProps = {
  title: string;
  src?: string;
  srcDoc?: string;
  height?: number;
  caption?: string;
  sandbox?: string;
};

export function HtmlPrototypeFrame({
  title,
  src,
  srcDoc,
  height = 720,
  caption,
  sandbox = "allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox",
}: HtmlPrototypeFrameProps) {
  const styles = useStyles();

  if (!src && !srcDoc) {
    throw new Error("HtmlPrototypeFrame requires src or srcDoc.");
  }

  return (
    <figure className={styles.root}>
      <div className={styles.header}>
        <figcaption className={styles.caption}>
          {caption ?? "Trusted HTML prototype reference"}
        </figcaption>
        {src ? (
          <Link
            href={src}
            target="_blank"
            rel="noreferrer"
          >
            <Open20Regular aria-hidden />
            Open prototype
          </Link>
        ) : null}
      </div>
      <iframe
        className={styles.frame}
        title={title}
        src={src}
        srcDoc={srcDoc}
        sandbox={sandbox}
        loading="lazy"
        style={{ height }}
      />
    </figure>
  );
}
