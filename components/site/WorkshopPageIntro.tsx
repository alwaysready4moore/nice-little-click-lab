import type { ReactNode } from "react";
import { WorkshopArt } from "./WorkshopArt";
import styles from "./workshop-interior.module.css";

export function WorkshopPageIntro({ label, title, children, art, note }: {
  label: string;
  title: string;
  children: ReactNode;
  art: "gift" | "work" | "plan" | "season" | "desk";
  note?: string;
}) {
  return (
    <section className={styles.intro}>
      <div className={styles.introCopy}>
        <p className="lab-label">{label}</p>
        <h1>{title}</h1>
        {children}
      </div>
      <div className={styles.introArt}>
        <WorkshopArt kind={art} />
        {note && <p>{note}</p>}
      </div>
    </section>
  );
}
