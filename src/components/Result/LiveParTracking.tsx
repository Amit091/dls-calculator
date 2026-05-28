import  { Card, Statistic } from "antd";

export const LiveParTracking = ({
  currentPar,
  team2CurrentScore,
  statusColor,
  statusLabel,
}: {
  currentPar: number;
  team2CurrentScore: number;
  statusColor: () => string;
  statusLabel: () => string | null;
}) => {
  return (
    <Card size="small" className="shadow-sm border-blue-100 bg-blue-50/60">
      <div className="grid grid-cols-3 gap-4">
        <Statistic
          title={
            <span className="text-xs text-gray-500">Par at This Point</span>
          }
          value={currentPar}
          suffix={<span className="text-xs text-gray-400">runs</span>}
          styles={{ value: { color: "#1d4ed8", fontSize: "1.25rem", gap: "0.5rem" } }}
        />
        <Statistic
          title={<span className="text-xs text-gray-500">Team 2 Score</span>}
          value={team2CurrentScore}
          suffix={<span className="text-xs text-gray-400">runs</span>}
          styles={{ value: { fontSize: "1.25rem" } }}
        />
        <div>
          <div className="text-xs text-gray-500 mb-1">Status</div>
          <div className={`text-base font-bold ${statusColor()}`}>
            {statusLabel()}
          </div>
        </div>
      </div>
    </Card>
  );
};
