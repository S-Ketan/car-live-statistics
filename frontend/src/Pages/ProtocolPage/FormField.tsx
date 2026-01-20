import type { Protocol } from "../ProtocolOverviewPage/types";
import { assertUnreachable } from "../../features/utils";
import type { JSX } from "react";

type Props = {
    item: Protocol['data']['data'][0];
    customTitle?: string;
    onChange: (updatedItem: Protocol['data']['data'][0]) => void;
}

export default function ProtocolFormField({ item, customTitle, onChange }: Props) {
    let inputChild: JSX.Element;
    if (item.type === 'checkBox') {
        inputChild = <input
            type="checkbox"
            checked={item.checked}
            onChange={e => onChange({ ...item, checked: e.target.checked })}
        />
    } else if (item.type === 'number') {
        inputChild = <input
            type="number"
            value={item.value}
            onChange={e => onChange({ ...item, value: e.target.value == "" ? undefined : +e.target.value })}
        />
    } else if (item.type === 'text') {
        inputChild = <input
            type="text"
            value={item.value}
            onChange={e => onChange({ ...item, value: e.target.value })}
        />
    } else {
        assertUnreachable(item);
    }

    return (
        <div className="protocol-form-group">
            <label>
                <span>
                    <b>{customTitle}</b> {item.name}
                </span>
                {inputChild}
            </label>
        </div>
    );
}
