import api from '../generated/components-api.json';

interface ApiProp {
  name: string;
  description: string;
  required: boolean;
  type: string;
  defaultValue: string | null;
}

interface ApiEntry {
  description: string;
  props: ApiProp[];
}

const API = api as Record<string, ApiEntry>;

export interface PropsTableProps {
  /** Component name as it appears in generated/components-api.json. */
  component: string;
  /** Optional note rendered under the table. */
  note?: string;
}

/**
 * Renders component props from generated/components-api.json. The JSON is
 * produced from the TypeScript sources by scripts/extract-components.mjs, so
 * the table cannot drift from the implementation.
 */
export function PropsTable({ component, note }: PropsTableProps) {
  const entry = API[component];
  if (!entry) return null;

  return (
    <div className="dp-props">
      <div
        className="dp-props__scroll"
        tabIndex={0}
        role="region"
        aria-label={`${component} props`}
      >
        <table className="dp-props__table">
          <thead>
            <tr>
              <th scope="col">Prop</th>
              <th scope="col">Type</th>
              <th scope="col">Default</th>
              <th scope="col">Description</th>
            </tr>
          </thead>
          <tbody>
            {entry.props.map((prop) => (
              <tr key={prop.name}>
                <td className="dp-props__cell-name">
                  <code className="dp-props__name">{prop.name}</code>
                  {prop.required ? <span className="dp-props__required">required</span> : null}
                </td>
                <td>
                  <code className="dp-props__type">{prop.type}</code>
                </td>
                <td>
                  {prop.defaultValue !== null ? (
                    <code className="dp-props__default">{prop.defaultValue}</code>
                  ) : (
                    <span className="dp-props__none">—</span>
                  )}
                </td>
                <td className="dp-props__cell-desc">{prop.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note ? <p className="dp-props__note">{note}</p> : null}
    </div>
  );
}
