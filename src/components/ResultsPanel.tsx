import { Alert } from "antd";
import type { DLSResult } from "../types";
import { ResourcePercentage } from "./Result/ResourcePercentage";
import { LiveParTracking } from "./Result/LiveParTracking";

interface Props {
  result: DLSResult;
  team1Score: number;
  team2CurrentScore?: number;
}

export default function ResultsPanel({
  result,
  team1Score,
  team2CurrentScore,
}: Props) {
  if (!result.isValid) {
    return (
      <Alert
        description={
          <>
            <div className="font-medium">Incomplete Input</div>
            <div className="text-sm">
              {result.errorMsg ?? "Please fill in all required fields."}
            </div>
          </>
        }
        type="warning"
        showIcon
        className="rounded-xl"
      />
    );
  }

  const { parScore, target, currentPar } = result;

  const statusColor = () => {
    if (currentPar === undefined || team2CurrentScore === undefined) return "";
    if (team2CurrentScore > currentPar) return "text-green-600";
    if (team2CurrentScore === currentPar) return "text-yellow-600";
    return "text-red-600";
  };

  const statusLabel = () => {
    if (currentPar === undefined || team2CurrentScore === undefined)
      return null;
    const diff = team2CurrentScore - currentPar;
    if (diff > 0) return `+${diff} ahead of par`;
    if (diff === 0) return "Exactly on par";
    return `${Math.abs(diff)} behind par`;
  };

  return (
    <div className="space-y-4">
      {/* Target — hero card */}
      <div
        className="rounded-2xl p-2 text-white shadow-lg"
        style={{
          background: "linear-gradient(135deg, #166534 0%, #16a34a 100%)",
        }}
      >
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-green-200 text-xs font-medium mb-1 uppercase tracking-wide">
              Team 1
            </div>
            <div className="text-2xl font-black">{team1Score}</div>
            <div className="text-green-200 text-[11px] mt-0.5">To Defense</div>
          </div>
          <div className="border-x border-green-400/40">
            <div className="text-green-200 text-xs font-medium mb-1 uppercase tracking-wide">
              Par (tie)
            </div>
            <div className="text-2xl font-black">{Math.floor(parScore)}</div>
            <div className="text-green-300 text-[11px] mt-0.5">
              {parScore.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-yellow-200 text-xs font-medium mb-1 uppercase tracking-wide">
              Target
            </div>
            <div className="text-2xl font-black text-yellow-300">{target}</div>
            <div className="text-green-200 text-[11px] mt-0.5">to win</div>
          </div>
        </div>
      </div>

      {/* Resource percentages */}
      <ResourcePercentage {...result} />

      {/* Live par tracking */}
      {currentPar !== undefined && team2CurrentScore !== undefined && (
        <div className="my-2">
          <LiveParTracking
            currentPar={currentPar}
            team2CurrentScore={team2CurrentScore}
            statusColor={statusColor}
            statusLabel={statusLabel}
          />
        </div>
      )}
    </div>
  );
}
