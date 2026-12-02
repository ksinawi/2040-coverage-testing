// Round 1: tests from the report's Methodology (Tables 2 and 3) plus the
// remaining Input Space Partitioning blocks for move(direction) (Table 1).
// Test names give the case ID, the requirement (R1-R6) or the ISP block (C1-C8).
const { newGame, loadBoard, readBoard, E, DIR } = require("./helpers");

let gm;
beforeEach(() => {
  jest.spyOn(Math, "random").mockReturnValue(0); // deterministic: a 2 in the first free cell
  gm = newGame();
  // For movement tests, record new-tile requests but do not add the tile,
  // so the board can be compared exactly as it is right after the move.
  gm.addRandomTile = jest.fn();
});
afterEach(() => jest.restoreAllMocks());

function move(rows, dir, state) {
  loadBoard(gm, rows, state);
  gm.move(dir);
  return readBoard(gm);
}
const column = (b, x = 0) => b.map(r => r[x]);

describe("Table 2: movement and scoring (row 1, move left)", () => {
  test("T1 R1,R3: [0,2,0,0] -> [2,0,0,0], +0", () => {
    expect(move([[0, 2, 0, 0], E, E, E], DIR.LEFT)[0]).toEqual([2, 0, 0, 0]);
    expect(gm.score).toBe(0);
    expect(gm.addRandomTile).toHaveBeenCalledTimes(1);
  });

  test("T2 R2,R3 (base choice): [2,2,0,0] -> [4,0,0,0], +4", () => {
    expect(move([[2, 2, 0, 0], E, E, E], DIR.LEFT)[0]).toEqual([4, 0, 0, 0]);
    expect(gm.score).toBe(4);
    expect(gm.addRandomTile).toHaveBeenCalledTimes(1);
    expect(gm.won).toBe(false);
    expect(gm.over).toBe(false);
  });

  test("T3 R2,R3: [2,4,0,0] -> unchanged, +0, no new tile", () => {
    expect(move([[2, 4, 0, 0], E, E, E], DIR.LEFT)[0]).toEqual([2, 4, 0, 0]);
    expect(gm.score).toBe(0);
    expect(gm.addRandomTile).not.toHaveBeenCalled();
  });

  test("T4 R2,R3: [2,2,2,2] -> [4,4,0,0], +8", () => {
    expect(move([[2, 2, 2, 2], E, E, E], DIR.LEFT)[0]).toEqual([4, 4, 0, 0]);
    expect(gm.score).toBe(8);
  });

  test("T5 R2,R3: [2,2,4,0] -> [4,4,0,0], +4 (merged tile does not merge again)", () => {
    expect(move([[2, 2, 4, 0], E, E, E], DIR.LEFT)[0]).toEqual([4, 4, 0, 0]);
    expect(gm.score).toBe(4);
  });

  test("T6 R1,R2,R3: [2,0,2,0] -> [4,0,0,0], +4", () => {
    expect(move([[2, 0, 2, 0], E, E, E], DIR.LEFT)[0]).toEqual([4, 0, 0, 0]);
    expect(gm.score).toBe(4);
  });

  test("T7 R2,R3: [2,2,2,0] -> [4,2,0,0], +4", () => {
    expect(move([[2, 2, 2, 0], E, E, E], DIR.LEFT)[0]).toEqual([4, 2, 0, 0]);
    expect(gm.score).toBe(4);
  });

  test("T7-right R2: [2,2,2,0] right -> [0,0,2,4]", () => {
    expect(move([[2, 2, 2, 0], E, E, E], DIR.RIGHT)[0]).toEqual([0, 0, 2, 4]);
  });

  test("T8 R2,R3,R5: [1024,1024,0,0] -> [2048,0,0,0], +2048, won", () => {
    expect(move([[1024, 1024, 0, 0], E, E, E], DIR.LEFT)[0]).toEqual([2048, 0, 0, 0]);
    expect(gm.score).toBe(2048);
    expect(gm.won).toBe(true);
    expect(gm.isGameTerminated()).toBe(true);
  });
});

describe("Table 2 in the other directions (C1)", () => {
  test("T2-up: column [2,2,4,0] up -> [4,4,0,0]", () => {
    const b = move([[2, 0, 0, 0], [2, 0, 0, 0], [4, 0, 0, 0], E], DIR.UP);
    expect(column(b)).toEqual([4, 4, 0, 0]);
    expect(gm.score).toBe(4);
  });

  test("T2-right: [2,2,0,0] right -> [0,0,0,4]", () => {
    expect(move([[2, 2, 0, 0], E, E, E], DIR.RIGHT)[0]).toEqual([0, 0, 0, 4]);
  });

  test("T2-down: column [2,2,0,0] down -> [0,0,0,4]", () => {
    expect(column(move([[2, 0, 0, 0], [2, 0, 0, 0], E, E], DIR.DOWN))).toEqual([0, 0, 0, 4]);
  });

  test("C1 invalid direction: current code throws TypeError (issue D1)", () => {
    loadBoard(gm, [[2, 2, 0, 0], E, E, E]);
    expect(() => gm.move(4)).toThrow(TypeError);
  });
});

describe("Remaining Base Choice blocks (Table 1)", () => {
  test("C2 = 16 (empty board): nothing moves, no new tile", () => {
    expect(move([E, E, E, E], DIR.LEFT)).toEqual([E, E, E, E]);
    expect(gm.addRandomTile).not.toHaveBeenCalled();
  });

  test("C2 = 1 (one empty cell): slide fills the gap", () => {
    const rows = [[2, 4, 8, 16], [4, 8, 16, 32], [8, 16, 32, 64], [0, 32, 64, 128]];
    expect(move(rows, DIR.LEFT)[3]).toEqual([32, 64, 128, 0]);
    expect(gm.addRandomTile).toHaveBeenCalledTimes(1);
  });

  test("C2 = 0 / C3 = false (full board, merge only)", () => {
    const rows = [[2, 2, 4, 8], [4, 8, 16, 32], [8, 16, 32, 64], [16, 32, 64, 128]];
    expect(move(rows, DIR.LEFT)[0]).toEqual([4, 4, 8, 0]);
    expect(gm.score).toBe(4);
  });

  test("C4 >= 2: [4,4,8,8] -> [8,16,0,0], +24", () => {
    expect(move([[4, 4, 8, 8], E, E, E], DIR.LEFT)[0]).toEqual([8, 16, 0, 0]);
    expect(gm.score).toBe(24);
  });

  test("C5 = 1: [2,0,4,0] slides without merging", () => {
    expect(move([[2, 0, 4, 0], E, E, E], DIR.LEFT)[0]).toEqual([2, 4, 0, 0]);
    expect(gm.score).toBe(0);
  });

  test("C5 = 2 across a wide gap: [2,0,0,2] -> [4,0,0,0]", () => {
    expect(move([[2, 0, 0, 2], E, E, E], DIR.LEFT)[0]).toEqual([4, 0, 0, 0]);
  });
});

describe("Table 3: state and spawning", () => {
  test("T9 R4: random < 0.9 gives a 2", () => {
    gm = newGame();
    loadBoard(gm, [E, E, E, E]);
    gm.addRandomTile();
    expect(readBoard(gm)[0][0]).toBe(2);
  });

  test("T9 R4: random >= 0.9 gives a 4", () => {
    Math.random.mockReturnValue(0.95);
    gm = newGame();
    loadBoard(gm, [E, E, E, E]);
    gm.addRandomTile();
    expect(readBoard(gm).flat().filter(v => v)).toEqual([4]);
  });

  test("T9 R4: a board-changing move adds exactly one tile in an empty cell", () => {
    gm = newGame();
    loadBoard(gm, [[0, 2, 0, 0], E, E, E]);
    gm.move(DIR.LEFT);
    expect(readBoard(gm)).toEqual([[2, 0, 0, 0], [2, 0, 0, 0], E, E]); // new 2 in first free cell
  });

  test("T10 R4: [2,4,0,0] left leaves board and score unchanged, no new tile", () => {
    gm = newGame();
    loadBoard(gm, [[2, 4, 0, 0], E, E, E]);
    gm.move(DIR.LEFT);
    expect(readBoard(gm)).toEqual([[2, 4, 0, 0], E, E, E]);
    expect(gm.score).toBe(0);
  });

  test("T13 R6 (corrected board): last move fills the board with no merges -> over", () => {
    gm = newGame(); // real addRandomTile
    loadBoard(gm, [[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [0, 8, 2, 8]]);
    gm.move(DIR.LEFT);
    expect(readBoard(gm)[3]).toEqual([8, 2, 8, 2]); // new 2 lands in the only free cell
    expect(gm.over).toBe(true);
    expect(gm.isGameTerminated()).toBe(true);
  });

  test("T13 draft board: [2,4,2,0] right + new 2 still leaves merges, so not over", () => {
    gm = newGame();
    loadBoard(gm, [[2, 4, 2, 0], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]]);
    gm.move(DIR.RIGHT);
    expect(readBoard(gm)[0]).toEqual([2, 2, 4, 2]);
    expect(gm.over).toBe(false);
  });

  test("T14 R6: a game that is over ignores moves", () => {
    expect(move([[2, 2, 0, 0], E, E, E], DIR.LEFT, { over: true })[0]).toEqual([2, 2, 0, 0]);
    expect(gm.score).toBe(0);
    expect(gm.addRandomTile).not.toHaveBeenCalled();
  });

  test("T15 R5: after a win the move is ignored", () => {
    expect(move([[2, 2, 0, 0], E, E, E], DIR.LEFT, { won: true })[0]).toEqual([2, 2, 0, 0]);
    expect(gm.score).toBe(0);
  });

  test("T15 R5: after a win with keep playing, the move is allowed", () => {
    expect(move([[2, 2, 0, 0], E, E, E], DIR.LEFT, { won: true, keepPlaying: true })[0]).toEqual([4, 0, 0, 0]);
  });

  test("Issue D2: restored locked board with over = false never becomes over", () => {
    gm = newGame();
    loadBoard(gm, [[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]]);
    gm.move(DIR.LEFT);
    expect(gm.movesAvailable()).toBe(false);
    expect(gm.over).toBe(false); // documents current behaviour
  });

  test("full board: addRandomTile adds nothing", () => {
    gm = newGame();
    const full = [[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]];
    loadBoard(gm, full);
    gm.addRandomTile();
    expect(readBoard(gm)).toEqual(full);
  });

  test("new game starts with exactly two tiles and score 0", () => {
    gm = newGame();
    expect(readBoard(gm).flat().filter(v => v).length).toBe(2);
    expect(gm.score).toBe(0);
  });
});
