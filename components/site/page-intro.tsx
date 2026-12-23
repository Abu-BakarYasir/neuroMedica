import type { ReactNode } from "react";

/** The opening panel shared by every page except the home page. */
export function PageIntro({
  label,
  title,
  children,
  aside,
}: {
  label: ReactNode;
  title: ReactNode;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className={aside ? "intro has-demo" : "intro"}>
      <div className="intro-in">
        <span className="lab">{label}</span>
        <h1>{title}</h1>
        <div className="sub">{children}</div>
      </div>
      {aside}
    </section>
  );
}
