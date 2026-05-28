import { Card, InputNumber, Select, Switch, Tooltip } from 'antd';
import { ThunderboltOutlined, InfoCircleOutlined } from '@ant-design/icons';
import type { Team2Input } from '../types';
import InterruptionForm from './InterruptionForm';

interface Props {
  value: Team2Input;
  maxOvers: number;
  onChange: (v: Team2Input) => void;
  showLiveTracking: boolean;
}

const WICKET_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: i,
  label: `${i} wkt${i !== 1 ? 's' : ''}`,
}));

export default function Team2Form({ value, maxOvers, onChange, showLiveTracking }: Props) {
  const patch = (p: Partial<Team2Input>) => onChange({ ...value, ...p });

  return (
    <Card
      title={
        <span className="flex items-center gap-2 text-blue-800 font-semibold">
          <ThunderboltOutlined />
          Team 2 — Chasing
        </span>
      }
      className="shadow-sm"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-5 items-end">
          <div>
            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">
              Overs Allocated
              <Tooltip title="Overs available to Team 2 (may differ from Team 1 due to rain)">
                <InfoCircleOutlined />
              </Tooltip>
            </div>
            <InputNumber
              min={1}
              max={maxOvers}
              value={value.oversAllocated}
              onChange={v => patch({ oversAllocated: v ?? maxOvers })}
              className="w-24"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center gap-3 mb-3">
            <Switch
              checked={value.interruptions.length > 0}
              onChange={checked =>
                patch({ interruptions: checked ? [{ oversCompleted: 0, wicketsLost: 0, oversResumedWith: 0 }] : [] })
              }
              size="small"
            />
            <span className="text-sm text-gray-600">Rain interruption during Team 2's innings</span>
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

        {showLiveTracking && (
          <div className="border-t pt-4">
            <div className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-3">
              Live Par Tracking (optional)
            </div>
            <div className="flex flex-wrap gap-4">
              <div>
                <div className="text-xs text-gray-500 mb-1">Current Score</div>
                <InputNumber
                  min={0}
                  max={999}
                  value={value.currentScore}
                  onChange={v => patch({ currentScore: v ?? undefined })}
                  placeholder="e.g. 120"
                  className="w-24"
                />
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Current Wickets</div>
                <Select
                  value={value.currentWickets}
                  options={WICKET_OPTIONS}
                  onChange={v => patch({ currentWickets: v })}
                  className="w-28"
                  placeholder="Wickets"
                />
              </div>
              <div>
                <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                  Overs Completed
                  <Tooltip title="Use x.y notation: e.g. 15.3 = 15 overs 3 balls">
                    <InfoCircleOutlined />
                  </Tooltip>
                </div>
                <InputNumber
                  min={0}
                  max={value.oversAllocated}
                  step={0.1}
                  value={value.currentOvers}
                  onChange={v => patch({ currentOvers: v ?? undefined })}
                  placeholder="e.g. 15.3"
                  className="w-28"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
