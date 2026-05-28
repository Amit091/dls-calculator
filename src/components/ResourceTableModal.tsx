import { Modal, Table, Tooltip } from 'antd';
import { getResourceTable } from '../utils/dls';

interface Props {
  open: boolean;
  onClose: () => void;
}

const WKTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const columns = [
  {
    title: 'Overs Rem.',
    dataIndex: 'overs',
    key: 'overs',
    fixed: 'left' as const,
    width: 90,
    render: (v: number) => <b>{v}</b>,
  },
  ...WKTS.map(w => ({
    title: (
      <Tooltip title={`${w} wicket${w !== 1 ? 's' : ''} lost`}>
        <span>{w}W</span>
      </Tooltip>
    ),
    key: `w${w}`,
    width: 66,
    render: (_: unknown, row: { resources: number[] }) => (
      <span className="text-gray-700">{row.resources[w].toFixed(1)}</span>
    ),
  })),
];

export default function ResourceTableModal({ open, onClose }: Props) {
  const data = getResourceTable();

  return (
    <Modal
      title="ICC DLS Standard Edition — Resource Table (%)"
      open={open}
      onCancel={onClose}
      footer={null}
      width={900}
    >
      <p className="text-xs text-gray-500 mb-3">
        Values show % of total resources remaining for each (overs remaining, wickets lost) combination.
        Generated using the exponential model fitted to ICC published anchor points.
      </p>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="overs"
        size="small"
        pagination={false}
        scroll={{ x: 780, y: 500 }}
        className="text-xs"
        rowClassName={row => row.overs % 10 === 0 ? 'bg-green-50 font-semibold' : ''}
      />
    </Modal>
  );
}
