import { Card, Radio, InputNumber, Tooltip } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';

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
    <Card
      title={
        <span className="flex items-center gap-2 text-green-800 font-semibold">
          Match Setup
          <Tooltip title="Select the match format. Custom allows any over count.">
            <InfoCircleOutlined className="text-gray-400 text-sm" />
          </Tooltip>
        </span>
      }
      className="shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-6">
        <div>
          <div className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">Format</div>
          <Radio.Group
            value={format}
            onChange={e => handleFormat(e.target.value)}
            optionType="button"
            buttonStyle="solid"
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
            className="w-24"
          />
        </div>

        <div className="text-sm text-gray-500 bg-green-50 border border-green-200 rounded-lg px-4 py-2">
          <span className="font-medium text-green-700">DLS Standard Edition</span>
          {' '}— ICC compliant resource model · G₅₀ = 245
        </div>
      </div>
    </Card>
  );
}
