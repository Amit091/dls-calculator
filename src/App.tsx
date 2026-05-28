import { useState, useMemo } from "react";
import { Button, Divider, Switch, ConfigProvider } from "antd";
import { TableOutlined } from "@ant-design/icons";

import MatchSetup from "./components/MatchSetup";
import Team1Form from "./components/Team1Form";
import Team2Form from "./components/Team2Form";
import ResultsPanel from "./components/ResultsPanel";
import ParScoreTable from "./components/ParScoreTable";
import ResourceTableModal from "./components/ResourceTableModal";

import { calculateDLS, generateParTable } from "./utils/dls";
import type { MatchInput } from "./types";

const DEFAULT_INPUT: MatchInput = {
  format: "ODI",
  maxOvers: 50,
  team1: {
    oversAllocated: 50,
    score: 0,
    wickets: 10,
    interruptions: [],
  },
  team2: {
    oversAllocated: 50,
    interruptions: [],
    currentScore: undefined,
    currentWickets: undefined,
    currentOvers: undefined,
  },
};

export default function App() {
  const [input, setInput] = useState<MatchInput>(DEFAULT_INPUT);
  const [showParTable, setShowParTable] = useState(true);
  const [showLive, setShowLive] = useState(false);
  const [resourceModalOpen, setResourceModalOpen] = useState(false);

  const handleFormatChange = (
    format: "T20" | "ODI" | "Custom",
    overs: number,
  ) => {
    setInput((prev) => ({
      ...prev,
      format,
      maxOvers: overs,
      team1: { ...prev.team1, oversAllocated: overs },
      team2: { ...prev.team2, oversAllocated: overs },
    }));
  };

  const result = useMemo(() => calculateDLS(input), [input]);

  const parRows = useMemo(() => {
    if (!result.isValid) return [];
    return generateParTable(
      input.team1.score,
      input.team2.oversAllocated,
      result.r1,
      result.r2,
    );
  }, [result, input.team1.score, input.team2.oversAllocated]);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#16a34a",
          borderRadius: 10,
        },
      }}
    >
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 py-6 px-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Header */}
          <div className="text-center pb-2">
            <div className="text-4xl mb-1">🏏</div>
            <h1 className="text-3xl font-black text-green-900 m-0 tracking-tight">
              DLS Calculator
            </h1>
            <p className="text-gray-500 mt-1 text-sm">
              Duckworth–Lewis–Stern Method · ICC Standard Edition
            </p>
            <Button
              icon={<TableOutlined />}
              size="small"
              className="mt-2"
              onClick={() => setResourceModalOpen(true)}
            >
              View Resource Table
            </Button>
          </div>

          {/* Match Setup */}
          <MatchSetup
            format={input.format}
            maxOvers={input.maxOvers}
            onChange={handleFormatChange}
          />

          {/* Team 1 */}
          <div className="my-2">
            <Team1Form
              value={input.team1}
              maxOvers={input.maxOvers}
              onChange={(team1) => setInput((prev) => ({ ...prev, team1 }))}
            />
          </div>

          {/* Between innings divider */}
          <Divider plain className="my-0! text-xs! text-gray-400!">
            Between innings
          </Divider>

          {/* Live tracking toggle */}
          <div className="flex items-center gap-3 px-1">
            <Switch checked={showLive} onChange={setShowLive} size="small" />
            <span className="text-sm text-gray-600">
              Enable live par tracking (Team 2 in progress)
            </span>
          </div>

          {/* Team 2 */}
          <div className="my-2">
            <Team2Form
              value={input.team2}
              maxOvers={input.maxOvers}
              onChange={(team2) => setInput((prev) => ({ ...prev, team2 }))}
              showLiveTracking={showLive}
            />
          </div>

          {/* Results */}
          <div className="my-2">
            <ResultsPanel
              result={result}
              team1Score={input.team1.score}
              team2CurrentScore={
                showLive ? input.team2.currentScore : undefined
              }
            />
          </div>

          {/* Par score table toggle */}
          <div className="my-2">
            {result.isValid && (
              <>
                <div className="flex items-center gap-3 px-1">
                  <Switch
                    checked={showParTable}
                    onChange={setShowParTable}
                    size="small"
                  />
                  <span className="text-sm text-gray-600">
                    Show over-by-over par score table
                  </span>
                </div>

                {showParTable && (
                  <ParScoreTable
                    rows={parRows}
                    team2OversAllocated={input.team2.oversAllocated}
                    maxOvers={input.maxOvers}
                    target={result.target}
                  />
                )}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="text-center text-xs text-gray-400 pb-4 space-y-1">
            <div>
              ICC DLS Standard Edition · G₅₀ = 245 · Resource model fitted to
              published ICC anchor points
            </div>
            <div>
              For official use, consult ICC-licensed software (ESP DLS).
            </div>
          </div>
        </div>
      </div>

      <ResourceTableModal
        open={resourceModalOpen}
        onClose={() => setResourceModalOpen(false)}
      />
    </ConfigProvider>
  );
}
