import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';

import styles from './index.module.css';

export default function Home(): ReactNode {
  return (
    <Layout
      title="DYP"
      description="Specification for DYP, a collaborative project-management workbench.">
      <header className={styles.heroBanner}>
        <div className="container">
          <h1 className={styles.heroTitle}>DYP</h1>
          <p className={styles.heroSubtitle}>
            Do your project. A collaborative workbench for WBS, OBS, Gantt, PERT,
            RACI, and FMEA.
          </p>
          <p className={styles.heroNote}>
            This site is the project specification. Application code follows in the
            build phase.
          </p>
          <div className={styles.buttons}>
            <Link className="button button--primary button--lg" to="/docs/introduction">
              Introduction
            </Link>
            <Link
              className="button button--secondary button--lg margin-left--md"
              to="/docs/specification/vision-and-scope">
              Read the specification
            </Link>
          </div>
        </div>
      </header>
      <main className="container margin-vert--lg">
        <div className={styles.cards}>
          <div className={styles.card}>
            <h2>One graph, many views</h2>
            <p>
              The WBS, OBS, Gantt, PERT, RACI, and FMEA views share one project
              graph. WBS ownership and OBS membership derive the RACI matrix
              instead of duplicating it.
            </p>
          </div>
          <div className={styles.card}>
            <h2>Local-first collaboration</h2>
            <p>
              Each project is a CRDT document. The desktop client keeps working
              offline, then merges with the team when the server is reachable.
            </p>
          </div>
          <div className={styles.card}>
            <h2>Desktop and terminal</h2>
            <p>
              A PySide6 client for the desktop and an Urwid server console that
              stays usable over SSH and tmux, shipped from the same Python core.
            </p>
          </div>
        </div>
      </main>
    </Layout>
  );
}
