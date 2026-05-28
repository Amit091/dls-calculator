import { useState } from 'react';
import { Card, Segmented, Table, Tag, Tooltip } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';
import type { ParRow } from '../types';

interface Props {
  rows: ParRow[];
  team2OversAllocated: number;
  maxOvers: number;
  target: number;
}

type Phase = 'All' | 'Powerplay' | 'Middle' | 'Death';
type Interval = 1 | 5 | 10 | 25;

/** ICC phase boundaries based on match format. */
function getPhaseBoundaries(maxOvers: number): Record<Phase, [number, number]> {
  if (maxOvers <= 20) {
    return {
      All:       [1, maxOvers],
      Powerplay: [1, Math.min(6, maxOvers)],
      Middle:    [7, Math.min(15, maxOvers)],
      Death:     [16, maxOvers],
    };
  }
  return {
    All:       [1, maxOvers],
    Powerplay: [1, Math.min(10, maxOvers)],
    Middle:    [11, Math.min(40, maxOvers)],
    Death:     [Math.min(41, maxOvers), maxOvers],
  };
}

const PHASE_COLORS: Record<Phase, string> = {
  All: 'default', Powerplay: 'blue', Middle: 'orange', Death: 'red',
};

const WICKET_COLS = [0, 1, 2, 3, 4, 5, 6, 7];

const INTERVAL_OPTIONS: { label: string; value: Interval }[] = [
  { label: 'Every over', value: 1 },
  { label: 'Every 5',    value: 5 },
  { label: 'Every 10',  value: 10 },
  { label: 'Every 25',  value: 25 },
];

export default function ParScoreTable({ rows, team2OversAllocated, maxOvers, target }: Props) {
  const [phase, setPhase] = useState<Phase>('All');
  const [interval, setInterval] = useState<Interval>(1);

  const bounds = getPhaseBoundaries(maxOvers);

  const phaseOptions = (['All', 'Powerplay', 'Middle', 'Death'] as Phase[]).map(p => {
    const [lo, hi] = bounds[p];
    const disabled = p !== 'All' && lo > team2OversAllocated;
    return {
      label: (
        <span className="flex flex-col items-center py-0.5 leading-tight">
          <span className="font-medium">{p}</span>
          <span className="text-[10px] opacity-60">
            {disabled ? 'n/a' : `Ov ${lo}–${Math.min(hi, team2OversAllocated)}`}
          </span>
        </span>
      ),
      value: p,
      disabled,
    };
  });

  const intervalOptions = INTERVAL_OPTIONS.map(opt => ({
    label: opt.label,
    value: opt.value,
    disabled: opt.value >= team2OversAllocated,
  }));

  const [lo, hi] = bounds[phase];
  const phaseEnd = Math.min(hi, team2OversAllocated);

  const displayRows = rows.filter(r => {
    if (r.over < lo || r.over > phaseEnd) return false;
    // always include the last over of the phase
    if (r.over === phaseEnd) return true;
    return r.over % interval === 0;
  });

  const columns = [
    {
      title: 'Over',
      dataIndex: 'over',
      key: 'over',
      fixed: 'left' as const,
      width: 72,
      render: (v: number) =>
        v === team2OversAllocated ? (
          <Tag color="green" className="text-xs">Final</Tag>
        ) : (
          <span className="font-semibold text-gray-700">{v}</span>
        ),
    },
    ...WICKET_COLS.map(w => ({
      title: (
        <Tooltip title={`Par score with ${w} wicket${w !== 1 ? 's' : ''} fallen`}>
          <span>{w}W</span>
        </Tooltip>
      ),
      key: `w${w}`,
      width: 68,
      render: (_: unknown, row: ParRow) => {
        const par = row.pars[w];
        const isTarget = par >= target - 1;
        return (
          <span className={isTarget ? 'font-bold text-green-700' : 'text-gray-600'}>
            {par}
          </span>
        );
      },
    })),
  ];

  const isScrollable = interval === 1 && phase === 'All';

  return (
    <Card
      title={
        <span className="flex items-center gap-2 text-gray-700 font-semibold">
          Par Score Table
          <Tooltip title="Par runs Team 2 should have at end of each over, per wickets fallen. Bold = at or above target.">
            <InfoCircleOutlined className="text-gray-400 text-sm" />
          </Tooltip>
        </span>
      }
      className="shadow-sm"
      extra={<Tag color="green">Target: {target}</Tag>}
    >
      {/* Filters */}
      <div className="space-y-2 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-gray-500 font-medium w-16 shrink-0">Over type</span>
          <Segmented
            options={phaseOptions}
            value={phase}
            onChange={v => setPhase(v as Phase)}
            size="small"
          />
          <Tag color={PHASE_COLORS[phase]} className="text-xs">
            Overs {lo}–{phaseEnd}
          </Tag>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-gray-500 font-medium w-16 shrink-0">Show</span>
          <Segmented
            options={intervalOptions}
            value={interval}
            onChange={v => setInterval(v as Interval)}
            size="small"
          />
          <span className="text-xs text-gray-400">{displayRows.length} rows</span>
        </div>
      </div>

      <div className="text-xs text-gray-400 mb-2">
        Columns = wickets fallen · Bold = on/above target
      </div>

      <Table
        columns={columns}
        dataSource={displayRows}
        rowKey="over"
        size="small"
        pagination={false}
        scroll={{ x: 660, y: isScrollable ? 400 : undefined }}
        className="text-xs"
        rowClassName={row => row.over % 5 === 0 ? 'bg-green-50' : ''}
      />
    </Card>
  );
}
