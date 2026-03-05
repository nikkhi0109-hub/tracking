/**
 * Wildlife Movement Prediction using Dynamic Programming
 * 
 * We model the forest as a grid. 
 * Each cell (x, y) has an "environmental attraction" value (food, water, shelter) 
 * and a "danger level" (highway, village).
 * 
 * The DP state: dp[t][x][y] = Maximum expected safety/attraction score 
 * an animal can accumulate reaching cell (x, y) at time t.
 * 
 * Alerts are triggered if the predicted path at any time t includes a cell 
 * with a danger level above a certain threshold.
 */

export const predictPath = (grid, startPos, steps) => {
  const rows = grid.length;
  const cols = grid[0].length;
  
  // Initialize DP table: time x rows x cols
  // dp[t][r][c] stores { score, path }
  const dp = Array.from({ length: steps + 1 }, () => 
    Array.from({ length: rows }, () => 
      Array.from({ length: cols }, () => ({ score: -Infinity, path: [] }))
    )
  );

  // Initial position
  dp[0][startPos.r][startPos.c] = { score: grid[startPos.r][startPos.c].attraction, path: [startPos] };

  for (let t = 0; t < steps; t++) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (dp[t][r][c].score === -Infinity) continue;

        // Possible movements (stay, up, down, left, right, diagonals)
        const moves = [
          [0, 0], [-1, 0], [1, 0], [0, -1], [0, 1],
          [-1, -1], [-1, 1], [1, -1], [1, 1]
        ];

        for (const [dr, dc] of moves) {
          const nr = r + dr;
          const nc = c + dc;

          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
            const nextCell = grid[nr][nc];
            // Animal is attracted to high attraction, avoids danger
            const moveScore = nextCell.attraction - nextCell.danger;
            const totalScore = dp[t][r][c].score + moveScore;

            if (totalScore > dp[t + 1][nr][nc].score) {
              dp[t + 1][nr][nc] = {
                score: totalScore,
                path: [...dp[t][r][c].path, { r: nr, c: nc }]
              };
            }
          }
        }
      }
    }
  }

  // Find the highest score at the final time step
  let bestEnd = { score: -Infinity, path: [] };
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (dp[steps][r][c].score > bestEnd.score) {
        bestEnd = dp[steps][r][c];
      }
    }
  }

  return bestEnd;
};

export const checkRisk = (path, grid, dangerThreshold = 0.5) => {
  return path.some(pos => grid[pos.r][pos.c].danger >= dangerThreshold);
};
