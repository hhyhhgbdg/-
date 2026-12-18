import assert from "node:assert/strict";
import test from "node:test";

import "../game.js";

const { Game, Plant, Projectile, Zombie, TOTAL_ZOMBIES } = globalThis.PvZ;

test("plant requires sun and an empty cell", () => {
  const game = new Game();
  game.sun = 0;
  assert.equal(game.plant("peashooter", 0, 0), false);
  game.sun = 100;
  assert.equal(game.plant("peashooter", 0, 0), true);
  assert.equal(game.sun, 0);
  assert.equal(game.plant("sunflower", 0, 0), false);
});

test("sunflower produces sun", () => {
  const game = new Game();
  game.sun = 0;
  game.plants = [new Plant("sunflower", 0, 0, 4.9)];
  game.update(0.2);
  assert.equal(game.sun, 25);
});

test("projectile kills zombie", () => {
  const game = new Game();
  game.spawnTimer = 999;
  game.zombies = [new Zombie(0, 2.0, 1)];
  game.projectiles = [new Projectile(0, 2.0)];
  game.update(0.01);
  assert.equal(game.zombies.length, 0);
  assert.equal(game.projectiles.length, 0);
});

test("zombie reaching left costs a life", () => {
  const game = new Game();
  game.spawnTimer = 999;
  game.zombies = [new Zombie(0, 0.01)];
  game.update(0.1);
  assert.equal(game.lives, 2);
});

test("win after last zombie", () => {
  const game = new Game();
  game.zombiesSpawned = TOTAL_ZOMBIES;
  game.update(0.01);
  assert.equal(game.state, "won");
});

test("lose when lives run out", () => {
  const game = new Game();
  game.spawnTimer = 999;
  game.lives = 1;
  game.zombies = [new Zombie(0, 0.01)];
  game.update(0.1);
  assert.equal(game.state, "lost");
});
