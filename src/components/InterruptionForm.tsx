import { Button, InputNumber, Select, Tooltip } from 'antd';
import { PlusOutlined, DeleteOutlined, InfoCircleOutlined } from '@ant-design/icons';
import type { Interruption } from '../types';
import { normalizeCricketOvers } from '../utils/cricket';

interface Props {
  interruptions: Interruption[];
  maxOvers: number;
  label?: string;
  onChange: (interruptions: Interruption[]) => void;
}

const WICKET_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: i,
  label: `${i} wkt${i !== 1 ? 's' : ''}`,
}));

export default function InterruptionForm({ interruptions, maxOvers, label = 'Interruption', onChange }: Props) {
  const add = () => {
    onChange([...interruptions, { oversCompleted: 0, wicketsLost: 0, oversResumedWith: 0 }]);
  };

  const remove = (i: number) => {
    onChange(interruptions.filter((_, idx) => idx !== i));
  };

  const update = (i: number, patch: Partial<Interruption>) => {
    onChange(interruptions.map((intr, idx) => idx === i ? { ...intr, ...patch } : intr));
  };

  return (
    <div className="space-y-3">
      {interruptions.map((intr, i) => (
        <div key={i} className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-wide">
              {label} #{i + 1}
            </span>
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => remove(i)}
              type="text"
            />
          </div>
          <div className="flex flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                Overs completed
                <Tooltip title="Use x.y notation: e.g. 23.4 means 23 overs 4 balls">
                  <InfoCircleOutlined />
                </Tooltip>
              </div>
              <InputNumber
                min={0}
                max={maxOvers}
                step={0.1}
                value={intr.oversCompleted}
                onChange={v => update(i, { oversCompleted: normalizeCricketOvers(v) ?? 0 })}
                placeholder="e.g. 23.4"
                className="w-28"
              />
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Wickets fallen</div>
              <Select
                value={intr.wicketsLost}
                options={WICKET_OPTIONS}
                onChange={v => update(i, { wicketsLost: v })}
                className="w-28"
              />
            </div>
            <div>
              <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                Overs after resumption
                <Tooltip title="How many overs are still available after play resumes">
                  <InfoCircleOutlined />
                </Tooltip>
              </div>
              <InputNumber
                min={0}
                max={maxOvers}
                step={0.1}
                value={intr.oversResumedWith}
                onChange={v => update(i, { oversResumedWith: normalizeCricketOvers(v) ?? 0 })}
                placeholder="e.g. 20"
                className="w-28"
              />
            </div>
          </div>
        </div>
      ))}

      <Button
        size="small"
        icon={<PlusOutlined />}
        onClick={add}
        className="border-dashed border-amber-400 text-amber-600 hover:border-amber-500"
      >
        Add {label}
      </Button>
    </div>
  );
}
