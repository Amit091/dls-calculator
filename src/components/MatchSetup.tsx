import { Card, Radio, InputNumber } from 'antd';

interface Props {
  format: 'T20' | 'ODI' | 'Custom';
  maxOvers: number;
  onChange: (format: 'T20' | 'ODI' | 'Custom', overs: number) => void;
}

const FORMATS = [
  { label: 'T20', value: 'T20', overs: 20 },
  { label: 'ODI', value: 'ODI', overs: 50 },
  { label: 'Custom', value: 'Custom', overs: 0 },
] as const;

export default function MatchSetup({ format, maxOvers, onChange }: Props) {
  const handleFormat = (f: 'T20' | 'ODI' | 'Custom') => {
    const preset = FORMATS.find(x => x.value === f);
    onChange(f, f === 'Custom' ? maxOvers : (preset?.overs ?? maxOvers));
  };

  return (
    <Card size="small" className="shadow-sm border-gray-100">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div>
          <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">Format</div>
          <Radio.Group
            value={format}
            onChange={e => handleFormat(e.target.value)}
            optionType="button"
            buttonStyle="solid"
            size="small"
          >
            {FORMATS.map(f => (
              <Radio.Button key={f.value} value={f.value}>{f.label}</Radio.Button>
            ))}
          </Radio.Group>
        </div>

        <div>
          <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">
            Overs per Side
          </div>
          <InputNumber
            min={5}
            max={50}
            value={maxOvers}
            disabled={format !== 'Custom'}
            onChange={v => onChange(format, v ?? maxOvers)}
            size="small"
            className="w-20"
          />
        </div>

        <div className="ml-auto text-xs text-gray-400 bg-green-50 border border-green-100 rounded-lg px-3 py-1.5">
          <span className="font-medium text-green-700">DLS Standard Edition</span>
          {' '}· G₅₀ = 245
        </div>
      </div>
    </Card>
  );
}
