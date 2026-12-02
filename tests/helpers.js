// Shared test helpers: stubs for the browser-only dependencies and
// helpers for loading/reading boards in the row-by-row form a player sees.
const GameManager = require("../src/game_manager");
const Grid = require("../src/grid");
const Tile = require("../src/tile");

// Stub dependencies injected into GameManager (no DOM, no localStorage).
function FakeInput() { this.on = function () {}; }
function FakeActuator() {
  this.actuateCalls = 0;
  this.actuate = function () { this.actuateCalls++; };
  this.continueGame = function () {};
}
function FakeStorage() {
  this.best = 0;
  this.getGameState = function () { return null; };
  this.setGameState = function () {};
  this.clearGameState = function () {};
  this.getBestScore = function () { return this.best; };
  this.setBestScore = function (s) { this.best = s; };
}

// Create a fresh game. Math.random must be mocked BEFORE calling this,
// because the constructor adds the two starting tiles.
function newGame() {
  return new GameManager(4, FakeInput, FakeActuator, FakeStorage);
}

// rows[y][x], 0 = empty. Converts to the column-major grid.cells[x][y].
function loadBoard(gm, rows, state = {}) {
  gm.grid = new Grid(4);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      if (rows[y][x]) gm.grid.insertTile(new Tile({ x, y }, rows[y][x]));
    }
  }
  gm.score = 0;
  gm.over = state.over || false;
  gm.won = state.won || false;
  gm.keepPlaying = state.keepPlaying || false;
}

// Reads the board back as rows[y][x], 0 = empty.
function readBoard(gm) {
  const rows = [];
  for (let y = 0; y < 4; y++) {
    rows.push([]);
    for (let x = 0; x < 4; x++) {
      const t = gm.grid.cells[x][y];
      rows[y].push(t ? t.value : 0);
    }
  }
  return rows;
}

const E = [0, 0, 0, 0]; // empty row
const DIR = { UP: 0, RIGHT: 1, DOWN: 2, LEFT: 3 };

module.exports = { newGame, loadBoard, readBoard, E, DIR, Grid, Tile };
