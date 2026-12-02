// Round 2: tests added after the first StrykerJS run. Each test names the
// surviving mutant (or uncovered branch) it was written to kill.
const { newGame, loadBoard, readBoard, E, DIR, Grid, Tile } = require("./helpers");
const GameManager = require("../src/game_manager");

let gm;
beforeEach(() => {
  jest.spyOn(Math, "random").mockReturnValue(0);
  gm = newGame();
});
afterEach(() => jest.restoreAllMocks());

const column = (b, x = 0) => b.map(r => r[x]);

describe("Traversal order and spawning on the vertical axis", () => {
  test("M1 Down traversal order: column [2,2,2,_] down -> [_,_,2,4]", () => {
    gm.addRandomTile = jest.fn();
    loadBoard(gm, [[2, 0, 0, 0], [2, 0, 0, 0], [2, 0, 0, 0], E]);
    gm.move(DIR.DOWN);
    expect(column(readBoard(gm))).toEqual([0, 0, 2, 4]);
  });

  test("M2 Up traversal order: column [_,2,2,2] up -> [4,2,_,_]", () => {
    gm.addRandomTile = jest.fn();
    loadBoard(gm, [E, [2, 0, 0, 0], [2, 0, 0, 0], [2, 0, 0, 0]]);
    gm.move(DIR.UP);
    expect(column(readBoard(gm))).toEqual([4, 2, 0, 0]);
  });

  test("M3 a vertical slide (no merge) adds exactly one new tile", () => {
    gm.addRandomTile = jest.fn();
    loadBoard(gm, [[2, 0, 0, 0], E, E, E]);
    gm.move(DIR.DOWN);
    expect(column(readBoard(gm))).toEqual([0, 0, 0, 2]);
    expect(gm.addRandomTile).toHaveBeenCalledTimes(1);
  });
});

describe("Merge state is reset between moves", () => {
  test("M4 a tile merged in one move can merge again in the next move", () => {
    gm.addRandomTile = jest.fn();
    loadBoard(gm, [[2, 2, 4, 0], E, E, E]);
    gm.move(DIR.LEFT);
    expect(readBoard(gm)[0]).toEqual([4, 4, 0, 0]);
    gm.move(DIR.LEFT);
    expect(readBoard(gm)[0]).toEqual([8, 0, 0, 0]);
    expect(gm.score).toBe(12);
  });

  test("M5 previousPosition records where a tile was before the move", () => {
    gm.addRandomTile = jest.fn();
    loadBoard(gm, [[0, 0, 0, 2], E, E, E]);
    gm.move(DIR.LEFT);
    expect(gm.grid.cells[0][0].previousPosition).toEqual({ x: 3, y: 0 });
  });
});

describe("New-tile boundaries and random cell choice", () => {
  test("M6 random value of exactly 0.9 gives a 4 (boundary of < 0.9)", () => {
    Math.random.mockReturnValue(0.9);
    loadBoard(gm, [E, E, E, E]);
    gm.addRandomTile();
    expect(readBoard(gm).flat()).toContain(4);
  });

  test("M7 random value 0.99 places the tile in the last free cell", () => {
    Math.random.mockReturnValue(0.99);
    loadBoard(gm, [E, E, E, E]);
    gm.addRandomTile();
    expect(gm.grid.cells[3][3]).not.toBeNull();
  });

  test("M8 randomAvailableCell on a full board returns undefined", () => {
    loadBoard(gm, [[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]]);
    expect(gm.grid.randomAvailableCell()).toBeUndefined();
  });
});

describe("State of a new game", () => {
  test("M9 a new game is not won, not over and not continued", () => {
    expect(gm.won).toBe(false);
    expect(gm.over).toBe(false);
    expect(gm.keepPlaying).toBe(false);
    expect(gm.isGameTerminated()).toBe(false);
  });

  test("M10 the game listens for move, restart and keepPlaying events", () => {
    const events = [];
    function RecordingInput() { this.on = (name) => events.push(name); }
    new GameManager(4, RecordingInput,
      function () { this.actuate = () => {}; this.continueGame = () => {}; },
      function () {
        this.getGameState = () => null; this.setGameState = () => {};
        this.clearGameState = () => {}; this.getBestScore = () => 0; this.setBestScore = () => {};
      });
    expect(events).toEqual(["move", "restart", "keepPlaying"]);
  });
});

describe("Matching on boards that are not full", () => {
  test("M11 tileMatchesAvailable is false for one tile on an otherwise empty board", () => {
    loadBoard(gm, [[2, 0, 0, 0], E, E, E]);
    expect(gm.tileMatchesAvailable()).toBe(false);
  });

  test("M12 a Tile created without a value defaults to 2", () => {
    expect(new Tile({ x: 1, y: 2 }).value).toBe(2);
  });
});

describe("Saving and restoring the game", () => {
  test("M13 grid and tile serialization round-trips the board", () => {
    loadBoard(gm, [[2, 0, 0, 0], [0, 4, 0, 0], E, [0, 0, 0, 8]]);
    const saved = gm.grid.serialize();
    expect(saved.size).toBe(4);
    expect(saved.cells[1][1]).toEqual({ position: { x: 1, y: 1 }, value: 4 });
    expect(saved.cells[2][2]).toBeNull();
    const restored = new Grid(saved.size, saved.cells);
    expect(restored.cells[3][3].value).toBe(8);
    expect(restored.cells[0][0].value).toBe(2);
  });

  test("M14 serialize() stores score and flags", () => {
    loadBoard(gm, [[2, 2, 0, 0], E, E, E], { won: true, keepPlaying: true });
    gm.score = 40;
    expect(gm.serialize()).toMatchObject({ score: 40, over: false, won: true, keepPlaying: true });
    expect(gm.serialize().grid.cells.length).toBe(4);
  });

  test("M15 the game is saved after a normal move and cleared when it is over", () => {
    const calls = [];
    gm.storageManager.setGameState = (s) => calls.push(["save", s.score]);
    gm.storageManager.clearGameState = () => calls.push(["clear"]);
    loadBoard(gm, [[2, 2, 0, 0], E, E, E]);
    gm.move(DIR.LEFT);
    expect(calls).toEqual([["save", 4]]);

    calls.length = 0;
    loadBoard(gm, [[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [0, 8, 2, 8]]);
    gm.move(DIR.LEFT);
    expect(gm.over).toBe(true);
    expect(calls).toEqual([["clear"]]);
  });

  test("M16 the display receives score, state and best score", () => {
    let shown;
    gm.actuator.actuate = (grid, meta) => { shown = meta; };
    gm.storageManager.best = 100;
    loadBoard(gm, [[2, 2, 0, 0], E, E, E]);
    gm.move(DIR.LEFT);
    expect(shown).toEqual({ score: 4, over: false, won: false, bestScore: 100, terminated: false });
  });

  test("M17 the best score is not lowered by a lower score", () => {
    gm.storageManager.best = 100;
    loadBoard(gm, [[2, 2, 0, 0], E, E, E]);
    gm.move(DIR.LEFT);
    expect(gm.storageManager.getBestScore()).toBe(100);
  });
});
