// Graph coverage tests for findFarthestPosition, tileMatchesAvailable,
// and the remaining branches of GameManager (setup, actuate, keepPlaying).
const { newGame, loadBoard, readBoard, E, DIR, Grid } = require("./helpers");
const GameManager = require("../src/game_manager");

let gm;
beforeEach(() => {
  jest.spyOn(Math, "random").mockReturnValue(0);
  gm = newGame();
});
afterEach(() => jest.restoreAllMocks());

const LEFT = { x: -1, y: 0 };

describe("findFarthestPosition (do-while loop prime paths)", () => {
  test("zero steps: tile already against the wall", () => {
    loadBoard(gm, [[2, 0, 0, 0], E, E, E]);
    const p = gm.findFarthestPosition({ x: 0, y: 0 }, LEFT);
    expect(p.farthest).toEqual({ x: 0, y: 0 });
    expect(p.next).toEqual({ x: -1, y: 0 }); // out of bounds
  });

  test("one step, stopped by the wall", () => {
    loadBoard(gm, [[0, 2, 0, 0], E, E, E]);
    expect(gm.findFarthestPosition({ x: 1, y: 0 }, LEFT).farthest).toEqual({ x: 0, y: 0 });
  });

  test("several steps, stopped by the wall", () => {
    loadBoard(gm, [[0, 0, 0, 2], E, E, E]);
    expect(gm.findFarthestPosition({ x: 3, y: 0 }, LEFT).farthest).toEqual({ x: 0, y: 0 });
  });

  test("stopped by another tile: next is that tile's cell", () => {
    loadBoard(gm, [[4, 0, 0, 2], E, E, E]);
    const p = gm.findFarthestPosition({ x: 3, y: 0 }, LEFT);
    expect(p.farthest).toEqual({ x: 1, y: 0 });
    expect(p.next).toEqual({ x: 0, y: 0 });
  });
});

describe("tileMatchesAvailable / movesAvailable on full boards", () => {
  const locked = [[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]];
  const withPair = (y, x, v) => locked.map((r, ry) => r.map((c, rx) => (ry === y && rx === x ? v : c)));

  test("T11 R6: full alternating board, no matching pair -> no moves", () => {
    loadBoard(gm, locked);
    expect(gm.tileMatchesAvailable()).toBe(false);
    expect(gm.movesAvailable()).toBe(false);
  });

  test("T12 R6: horizontal pair in a corner -> move available", () => {
    loadBoard(gm, withPair(0, 1, 2)); // row 0 = [2,2,2,4]
    expect(gm.tileMatchesAvailable()).toBe(true);
  });

  test("T12 R6: pair on the right edge -> move available", () => {
    loadBoard(gm, withPair(1, 3, 4)); // row 1 = [4,2,4,4]
    expect(gm.tileMatchesAvailable()).toBe(true);
  });

  test("T12 R6: pair in the interior -> move available", () => {
    loadBoard(gm, withPair(1, 1, 4)); // row 1 = [4,4,4,2]
    expect(gm.tileMatchesAvailable()).toBe(true);
  });

  test("board with an empty cell -> movesAvailable true", () => {
    loadBoard(gm, withPair(3, 3, 0));
    expect(gm.movesAvailable()).toBe(true);
  });
});

describe("Other GameManager branches", () => {
  test("setup restores a previously saved game", () => {
    const saved = { grid: { size: 4, cells: new Grid(4).serialize().cells }, score: 120, over: false, won: false, keepPlaying: false };
    saved.grid.cells[0][0] = { position: { x: 0, y: 0 }, value: 8 };
    function SavedStorage() {
      this.getGameState = () => saved;
      this.setGameState = () => {};
      this.clearGameState = () => {};
      this.getBestScore = () => 0;
      this.setBestScore = () => {};
    }
    const g = new GameManager(4, function () { this.on = () => {}; },
      function () { this.actuate = () => {}; this.continueGame = () => {}; }, SavedStorage);
    expect(g.score).toBe(120);
    expect(readBoard(g)[0][0]).toBe(8);
  });

  test("best score is updated when the score beats it", () => {
    loadBoard(gm, [[2, 2, 0, 0], E, E, E]);
    gm.move(DIR.LEFT);
    expect(gm.storageManager.getBestScore()).toBe(4);
  });

  test("keepPlaying after a win lets the game continue", () => {
    loadBoard(gm, [[1024, 1024, 0, 0], E, E, E]);
    gm.move(DIR.LEFT);
    expect(gm.isGameTerminated()).toBe(true);
    GameManager.prototype.keepPlaying.call(gm);
    expect(gm.isGameTerminated()).toBe(false);
  });

  test("restart resets the score and board", () => {
    loadBoard(gm, [[2, 2, 0, 0], E, E, E]);
    gm.move(DIR.LEFT);
    gm.restart();
    expect(gm.score).toBe(0);
    expect(readBoard(gm).flat().filter(v => v).length).toBe(2);
  });
});
