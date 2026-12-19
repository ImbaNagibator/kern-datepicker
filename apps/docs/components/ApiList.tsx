import api from '../generated/engine-api.json';

interface ApiMember {
  name: string;
  type: string;
  optional: boolean;
  description: string;
}

interface ApiTag {
  name: string;
  text: string;
}

interface ApiEntry {
  name: string;
  kind: 'function' | 'interface' | 'type' | 'const';
  signature: string;
  description: string;
  tags?: ApiTag[];
  members?: ApiMember[];
}

const MODULES = api as Record<string, ApiEntry[]>;

export interface ApiListProps {
  /** Module keys from generated/engine-api.json to render, in order. */
  modules: string[];
}

/**
 * Renders exported functions, types, constants and interfaces from
 * generated/engine-api.json. The JSON is produced from the TypeScript sources
 * by scripts/extract-api.mjs, so signatures and JSDoc cannot drift from code.
 */
export function ApiList({ modules }: ApiListProps) {
  return (
    <div className="api-list">
      {modules.flatMap((moduleName) =>
        (MODULES[moduleName] ?? []).map((entry) => (
          <article className="api" key={`${moduleName}-${entry.name}`}>
            <div className="api__head">
              <code className="api__name">{entry.name}</code>
              <span className="api__kind">{entry.kind}</span>
            </div>
            <pre className="api__signature">
              <code>{entry.signature}</code>
            </pre>
            {entry.description ? <p className="api__description">{entry.description}</p> : null}
            {(entry.tags ?? []).map((tag) => (
              <p className="api__tag" key={tag.name}>
                <span className="api__tag-name">{tag.name}</span> {tag.text}
              </p>
            ))}
            {entry.members && entry.members.length > 0 ? (
              <div className="api__members-scroll">
                <table className="api__members">
                  <thead>
                    <tr>
                      <th scope="col">Member</th>
                      <th scope="col">Type</th>
                      <th scope="col">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entry.members.map((member) => (
                      <tr key={member.name}>
                        <td>
                          <code className="api__member-name">
                            {member.name}
                            {member.optional ? '?' : ''}
                          </code>
                        </td>
                        <td>
                          <code className="api__member-type">{member.type}</code>
                        </td>
                        <td>{member.description || <span className="api__none">—</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </article>
        )),
      )}
    </div>
  );
}
