import type { ReactNode } from 'react';

export interface ComponentDemoProps {
  title: string;
  description?: string;
  /** Code sample shown under the live preview. */
  code: string;
  children: ReactNode;
}

/** Preview frame shared by the component pages: live canvas on top, code below. */
export function ComponentDemo({ title, description, code, children }: ComponentDemoProps) {
  return (
    <div className="dp-demo">
      <div className="dp-demo__head">
        <h3 className="dp-demo__title">{title}</h3>
        {description ? <p className="dp-demo__desc">{description}</p> : null}
      </div>
      <div className="dp-demo__canvas">{children}</div>
      <pre className="dp-code dp-demo__code">
        <code>{code}</code>
      </pre>
    </div>
  );
}
