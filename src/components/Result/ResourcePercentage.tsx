import type { FC } from "react";
import type { DLSResult } from "../../types";
import {
  InfoCircleOutlined,
  TrophyOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import { Card, Tooltip, Tag, Alert } from "antd";

type props = DLSResult & {
  demo?: string;
};

export const ResourcePercentage: FC<props> = (result) => {
  const team2HasMore = result.r2 > result.r1;
  const { r1, r2, resourcesLostTeam1, resourcesLostTeam2 } = result;
  return (
    <Card
      size="small"
      className="shadow-sm border-green-100"
      title={
        <span className="flex items-center gap-1.5 text-sm text-gray-600 font-medium">
          Resource Percentages
          <Tooltip title="Resources represent the proportion of scoring opportunities available. Calculated using ICC DLS Standard Edition model.">
            <InfoCircleOutlined className="text-gray-400" />
          </Tooltip>
        </span>
      }
    >
      <div className="grid grid-cols-3 gap-4 text-center py-0.5">
        <div>
          <div className="flex items-center justify-center gap-1 text-xs text-gray-500 mb-1">
            <TrophyOutlined className="text-green-600" />
            Team 1 (R₁)
          </div>
          <div className="text-2xl font-bold text-green-700">
            {r1.toFixed(1)}%
          </div>
          {resourcesLostTeam1 > 0 && (
            <Tag color="orange" className="mt-1 text-xs">
              −{resourcesLostTeam1.toFixed(1)}% lost
            </Tag>
          )}
        </div>

        <div className="border-x border-gray-100">
          <div className="flex items-center justify-center gap-1 text-xs text-gray-500 mb-1">
            <ThunderboltOutlined className="text-blue-600" />
            Team 2 (R₂)
          </div>
          <div className="text-2xl font-bold text-blue-700">
            {r2.toFixed(1)}%
          </div>
          {resourcesLostTeam2 > 0 && (
            <Tag color="orange" className="mt-1 text-xs">
              −{resourcesLostTeam2.toFixed(1)}% lost
            </Tag>
          )}
        </div>

        <div>
          <div className="text-xs text-gray-500 mb-1">
            R₂ / R₁ (
            <Tag
              color={team2HasMore ? "blue" : r2 < r1 ? "green" : "default"}
              className="mt-1 text-xs"
            >
              {team2HasMore ? "T2 more" : r2 < r1 ? "T2 less" : "Equal"}
            </Tag>
            )
          </div>
          <div className="text-2xl font-bold text-gray-700">
            {((r2 / r1) * 100).toFixed(1)}%
          </div>
        </div>
      </div>

      {team2HasMore && (
        <Alert
          className="mt-3"
          type="info"
          showIcon
          description={
            <span className="text-xs">
              Team 2 has more resources — G₅₀ adjustment: +
              {((245 * (r2 - r1)) / 100).toFixed(1)} runs added to Team 1's
              score.
            </span>
          }
        />
      )}
    </Card>
  );
};
