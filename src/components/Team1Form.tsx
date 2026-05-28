import { Card, InputNumber, Select, Switch } from 'antd';
import { TrophyOutlined } from '@ant-design/icons';
import type { Team1Input } from '../types';
import InterruptionForm from './InterruptionForm';

interface Props {
  value: Team1Input;
  maxOvers: number;
  onChange: (v: Team1Input) => void;
}

const WICKET_OPTIONS = Array.from({ length: 11 }, (_, i) => ({
  value: i,
  label: i === 10 ? 'All out (10)' : `${i} wkt${i !== 1 ? 's' : ''}`,
}));

export default function Team1Form({ value, maxOvers, onChange }: Props) {
  const patch = (p: Partial<Team1Input>) => onChange({ ...value, ...p });

  return (
    <Card
      title={
        <span className="flex items-center gap-2 text-green-800 font-semibold">
          <TrophyOutlined />
          Team 1 — Batting First
        </span>
      }
      className="shadow-sm"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-5">
          <div>
            <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">Overs Allocated</div>
            <InputNumber
              min={1}
              max={maxOvers}
              value={value.oversAllocated}
              onChange={v => patch({ oversAllocated: v ?? maxOvers })}
              className="w-24"
            />
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">Final Score</div>
            <InputNumber
              min={0}
              max={999}
              value={value.score}
              onChange={v => patch({ score: v ?? 0 })}
              placeholder="e.g. 287"
              className="w-28"
            />
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">Wickets Lost</div>
            <Select
              value={value.wickets}
              options={WICKET_OPTIONS}
              onChange={v => patch({ wickets: v })}
              className="w-36"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center gap-3 mb-3">
            <Switch
              checked={value.interruptions.length > 0}
              onChange={checked => patch({ interruptions: checked ? [{ oversCompleted: 0, wicketsLost: 0, oversResumedWith: 0 }] : [] })}
              size="small"
            />
            <span className="text-sm text-gray-600">Rain interruption during Team 1's innings</span>
          </div>

          {value.interruptions.length > 0 && (
            <InterruptionForm
              interruptions={value.interruptions}
              maxOvers={maxOvers}
              label="Rain Stop"
              onChange={interruptions => patch({ interruptions })}
            />
          )}
        </div>
      </div>
    </Card>
  );
}
