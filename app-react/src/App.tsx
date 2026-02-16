import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import "./App.css";

const SERVICE = "/odata/v4/player";
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

type Player = {
  ID: string;
  name: string;
  email: string;
};

type PlayerTotal = {
  ID: string | null;
  totalPoints: number | null;
};

type ODataList<T> = {
  value: T[];
};

type ScoreRow = {
  ID: string;
  name: string;
  email: string;
  totalPoints: number;
};

async function odataRequest(url: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(url, init);
  if (!response.ok) {
    const message = (await response.text()).trim();
    throw new Error(message || `Request failed (${response.status})`);
  }
  return response;
}

async function odataJson<T>(url: string): Promise<T> {
  const response = await odataRequest(url, {
    headers: { Accept: "application/json" },
  });
  return (await response.json()) as T;
}

export default function App() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [totals, setTotals] = useState<Record<string, number>>({});
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>("");

  const [playerName, setPlayerName] = useState<string>("");
  const [playerEmail, setPlayerEmail] = useState<string>("");
  const [scorePoints, setScorePoints] = useState<string>("");
  const [scoreMatch, setScoreMatch] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const selectedPlayer = useMemo(
    () => players.find((player) => player.ID === selectedPlayerId) ?? null,
    [players, selectedPlayerId]
  );

  const scoreRows = useMemo<ScoreRow[]>(() => {
    return players
      .map((player) => ({
        ID: player.ID,
        name: player.name,
        email: player.email,
        totalPoints: totals[player.ID] ?? 0,
      }))
      .sort((left, right) => {
        if (right.totalPoints !== left.totalPoints) {
          return right.totalPoints - left.totalPoints;
        }
        return left.name.localeCompare(right.name);
      });
  }, [players, totals]);

  const maxScore = useMemo(() => {
    return scoreRows.reduce((max, row) => Math.max(max, row.totalPoints), 0);
  }, [scoreRows]);

  const loadData = useCallback(async (): Promise<void> => {
    try {
      setError("");
      const [playersResult, totalsResult] = await Promise.all([
        odataJson<ODataList<Player>>(
          `${SERVICE}/Players?$select=ID,name,email&$orderby=createdAt desc`
        ),
        odataJson<ODataList<PlayerTotal>>(`${SERVICE}/PlayerTotals`),
      ]);

      const playerList = playersResult.value ?? [];
      setPlayers(playerList);

      setSelectedPlayerId((currentSelected) => {
        if (currentSelected && playerList.some((player) => player.ID === currentSelected)) {
          return currentSelected;
        }
        return playerList[0]?.ID ?? "";
      });

      const nextTotals: Record<string, number> = {};
      for (const row of totalsResult.value ?? []) {
        if (!row.ID) continue;
        nextTotals[row.ID] = Number(row.totalPoints ?? 0);
      }
      setTotals(nextTotals);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load data";
      setError(message);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function addPlayer(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    const name = playerName.trim();
    const email = playerEmail.trim().toLowerCase();

    if (!name) {
      setError("Player name is required.");
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      setError("Enter a valid email address.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await odataRequest(`${SERVICE}/Players`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });

      setPlayerName("");
      setPlayerEmail("");
      await loadData();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to add player";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function addScore(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!selectedPlayerId) {
      setError("Select a player first.");
      return;
    }

    const points = Number(scorePoints);
    if (!Number.isInteger(points) || points <= 0) {
      setError("Points must be a whole number greater than zero.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await odataRequest(`${SERVICE}/Scores`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          player_ID: selectedPlayerId,
          points,
          match: scoreMatch.trim() || "Match",
          playedAt: new Date().toISOString().slice(0, 10),
        }),
      });

      setScorePoints("");
      setScoreMatch("");
      await loadData();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to add score";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function deletePlayer(id: string): Promise<void> {
    if (!window.confirm("Delete this player and related scores?")) return;

    try {
      setLoading(true);
      setError("");
      await odataRequest(`${SERVICE}/Players(${id})`, { method: "DELETE" });
      await loadData();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete player";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Player Tracker</h1>
        <p>Simple player management with score tracking.</p>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <section className="panel">
        <h2>Add Player</h2>
        <form className="form-grid" onSubmit={(event) => void addPlayer(event)}>
          <input
            value={playerName}
            onChange={(event) => setPlayerName(event.target.value)}
            placeholder="Player name"
            disabled={loading}
            required
          />
          <input
            type="email"
            value={playerEmail}
            onChange={(event) => setPlayerEmail(event.target.value)}
            placeholder="player@email.com"
            disabled={loading}
            required
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Saving..." : "Add Player"}
          </button>
        </form>
      </section>

      <section className="panel">
        <h2>Add Score</h2>
        <form className="form-grid score-grid" onSubmit={(event) => void addScore(event)}>
          <select
            value={selectedPlayerId}
            onChange={(event) => setSelectedPlayerId(event.target.value)}
            disabled={loading || players.length === 0}
          >
            <option value="">Select player</option>
            {players.map((player) => (
              <option key={player.ID} value={player.ID}>
                {player.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            step="1"
            value={scorePoints}
            onChange={(event) => setScorePoints(event.target.value)}
            placeholder="Points"
            disabled={loading || !selectedPlayerId}
            required
          />
          <input
            value={scoreMatch}
            onChange={(event) => setScoreMatch(event.target.value)}
            placeholder="Match (optional)"
            disabled={loading || !selectedPlayerId}
          />
          <button type="submit" className="btn btn-primary" disabled={loading || !selectedPlayerId}>
            {loading ? "Saving..." : "Add Score"}
          </button>
        </form>
        {selectedPlayer && <p className="hint">Selected: {selectedPlayer.name}</p>}
      </section>

      <section className="panel">
        <h2>Score Overview</h2>
        {scoreRows.length === 0 ? (
          <p className="empty">No scores yet. Add scores to populate the chart and grid.</p>
        ) : (
          <>
            <div className="score-chart" role="img" aria-label="Total score chart by player">
              {scoreRows.map((row) => {
                const widthPercent = maxScore > 0 ? Math.max((row.totalPoints / maxScore) * 100, 6) : 0;
                return (
                  <div key={`chart-${row.ID}`} className="chart-row">
                    <span className="chart-name">{row.name}</span>
                    <div className="chart-track">
                      <div className="chart-fill" style={{ width: `${widthPercent}%` }} />
                    </div>
                    <span className="chart-value">{row.totalPoints}</span>
                  </div>
                );
              })}
            </div>

            <div className="score-grid-board">
              <div className="score-grid-row score-grid-header">
                <span>#</span>
                <span>Player</span>
                <span>Email</span>
                <span>Points</span>
              </div>
              {scoreRows.map((row, index) => (
                <div key={`grid-${row.ID}`} className="score-grid-row">
                  <span>{index + 1}</span>
                  <span>{row.name}</span>
                  <span>{row.email}</span>
                  <strong>{row.totalPoints}</strong>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="panel">
        <div className="panel-title-row">
          <h2>Players Grid</h2>
          <span className="count">{players.length}</span>
        </div>

        {players.length === 0 ? (
          <p className="empty">No players yet.</p>
        ) : (
          <div className="player-grid">
            {players.map((player) => (
              <article
                key={player.ID}
                className={`player-card ${selectedPlayerId === player.ID ? "is-selected" : ""}`}
              >
                <div className="player-main">
                  <h3>{player.name}</h3>
                  <p>{player.email}</p>
                </div>

                <div className="stat-row">
                  <span>Total Points</span>
                  <strong>{totals[player.ID] ?? 0}</strong>
                </div>

                <div className="card-actions">
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={loading}
                    onClick={() => void deletePlayer(player.ID)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
