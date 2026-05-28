import { Alert, Card, Statistic, Tag, Tooltip } from 'antd';
import { TrophyOutlined, InfoCircleOutlined, ThunderboltOutlined } from '@ant-design/icons';
import type { DLSResult } from '../types';

interface Props {
  result: DLSResult;
  team1Score: number;
  team2CurrentScore?: number;
}

export default function ResultsPanel({ result, team1Score, team2CurrentScore }: Props) {
  if (!result.isValid) {
    return (
      <Alert
        message="Incomplete Input"
        description={result.errorMsg ?? 'Please fill in all required fields.'}
        type="warning"
        showIcon
        className="rounded-xl"
      />
    );
  }

  const team2HasMore = result.r2 > result.r1;
  const { r1, r2, parScore, target, currentPar } = result;

  const statusColor = () => {
    if (currentPar === undefined || team2CurrentScore === undefined) return '';
    if (team2CurrentScore > currentPar) return 'text-green-600';
    if (team2CurrentScore === currentPar) return 'text-yellow-600';
    return 'text-red-600';
  };

  const statusLabel = () => {
    if (currentPar === undefined || team2CurrentScore === undefined) return null;
    const diff = team2CurrentScore - currentPar;
    if (diff > 0) return `+${diff} ahead of par`;
    if (diff === 0) return 'Exactly on par';
    return `${Math.abs(diff)} behind par`;
  };

  return (
    <div className="space-y-4">
      {/* Resource comparison */}
      <Card className="shadow-sm border-green-200">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Resource Percentages
          <Tooltip title="Resources represent the proportion of scoring opportunities available. Calculated using ICC DLS Standard Edition model.">
            <InfoCircleOutlined className="ml-1 text-gray-400" />
          </Tooltip>
        </div>
        <div className="flex gap-8 flex-wrap">
          <div className="text-center">
            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
              <TrophyOutlined className="text-green-600" />
              Team 1 (R₁)
            </div>
            <div className="text-2xl font-bold text-green-700">
              {r1.toFixed(1)}%
            </div>
            {result.resourcesLostTeam1 > 0 && (
              <Tag color="orange" className="mt-1 text-xs">
                −{result.resourcesLostTeam1.toFixed(1)}% lost
              </Tag>
            )}
          </div>
          <div className="text-center">
            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
              <ThunderboltOutlined className="text-blue-600" />
              Team 2 (R₂)
            </div>
            <div className="text-2xl font-bold text-blue-700">
              {r2.toFixed(1)}%
            </div>
            {result.resourcesLostTeam2 > 0 && (
              <Tag color="orange" className="mt-1 text-xs">
                −{result.resourcesLostTeam2.toFixed(1)}% lost
              </Tag>
            )}
          </div>
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">R₂ / R₁</div>
            <div className="text-2xl font-bold text-gray-700">
              {((r2 / r1) * 100).toFixed(1)}%
            </div>
            <Tag
              color={team2HasMore ? "blue" : r2 < r1 ? "green" : "default"}
              className="mt-1 text-xs"
            >
              {team2HasMore
                ? "Team 2 has more"
                : r2 < r1
                  ? "Team 2 has less"
                  : "Equal"}
            </Tag>
          </div>
        </div>

        {team2HasMore && (
          <Alert
            className="mt-3"
            type="info"
            showIcon
            message={
              <span className="text-xs">
                Team 2 has more resources (Team 1's innings was curtailed). G₅₀
                adjustment applied: +{((245 * (r2 - r1)) / 100).toFixed(1)} runs
                added to Team 1's score.
              </span>
            }
          />
        )}
      </Card>

      {/* Target */}
      <div className="my-2">
        <div
          className="rounded-2xl p-6 text-white shadow-lg"
          style={{
            background: "linear-gradient(135deg, #166534 0%, #16a34a 100%)",
          }}
        >
          <div className="flex flex-wrap justify-around gap-6 text-center">
            <div>
              <div className="text-green-200 text-sm mb-1 font-medium">
                Team 1 Score
              </div>
              <div className="text-4xl font-black">{team1Score}</div>
            </div>
            <div className="border-l border-green-400 opacity-50" />
            <div>
              <div className="text-green-200 text-sm mb-1 font-medium">
                Par Score (tie)
              </div>
              <div className="text-4xl font-black">{Math.floor(parScore)}</div>
              <div className="text-green-300 text-xs mt-1">
                ({parScore.toFixed(2)} exact)
              </div>
            </div>
            <div className="border-l border-green-400 opacity-50" />
            <div>
              <div className="text-yellow-200 text-sm mb-1 font-medium">
                Target (to win)
              </div>
              <div className="text-5xl font-black text-yellow-300">
                {target}
              </div>
              <div className="text-green-200 text-xs mt-1">
                Team 2 needs {target} runs
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live par tracking */}
      <div className="my-2">
        {currentPar !== undefined && team2CurrentScore !== undefined && (
          <Card className="shadow-sm border-blue-200 bg-blue-50">
            <div className="flex flex-wrap gap-6 items-center">
              <Statistic
                title="Par at This Point"
                value={currentPar}
                suffix="runs"
                valueStyle={{ color: "#1d4ed8" }}
              />
              <Statistic
                title="Team 2 Score"
                value={team2CurrentScore}
                suffix="runs"
              />
              <div>
                <div className="text-xs text-gray-500 mb-1">Status</div>
                <div className={`text-xl font-bold ${statusColor()}`}>
                  {statusLabel()}
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
