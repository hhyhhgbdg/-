(() => {
const COLS = 9;
const ROWS = 5;
const TOTAL_ZOMBIES = 8;
const PLANT_COSTS = { sunflower: 50, peashooter: 100 };

class Plant {
  constructor(kind, col, row, timer = 0) {
    this.kind = kind;
    this.col = col;
    this.row = row;
    this.timer = timer;
  }
}

class Zombie {
  constructor(row, x, hp = 3) {
    this.row = row;
    this.x = x;
    this.hp = hp;
  }
}

class Projectile {
  constructor(row, x) {
    this.row = row;
    this.x = x;
  }
}

class Game {
  constructor(rng = Math.random) {
    this.rng = rng;
    this.reset();
  }

  reset() {
    this.plants = [];
    this.zombies = [];
    this.projectiles = [];
    this.sun = 150;
    this.lives = 3;
    this.spawnTimer = 2.0;
    this.zombiesSpawned = 0;
    this.state = "playing";
  }

  plant(kind, col, row) {
    if (
      this.state !== "playing" ||
      !Object.prototype.hasOwnProperty.call(PLANT_COSTS, kind)
    ) {
      return false;
    }
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) {
      return false;
    }
    if (this.plants.some((plant) => plant.col === col && plant.row === row)) {
      return false;
    }
    const cost = PLANT_COSTS[kind];
    if (this.sun < cost) {
      return false;
    }
    this.sun -= cost;
    this.plants.push(new Plant(kind, col, row));
    return true;
  }

  update(dt) {
    if (this.state !== "playing") {
      return;
    }
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.zombiesSpawned < TOTAL_ZOMBIES) {
      this.zombies.push(new Zombie(Math.floor(this.rng() * ROWS), COLS + 0.5));
      this.zombiesSpawned += 1;
      this.spawnTimer = 4.0;
    }
    for (const plant of this.plants) {
      plant.timer += dt;
      if (plant.kind === "sunflower" && plant.timer >= 5.0) {
        plant.timer -= 5.0;
        this.sun += 25;
      } else if (plant.kind === "peashooter" && plant.timer >= 1.0) {
        const targets = this.zombies.filter(
          (zombie) => zombie.row === plant.row && zombie.x > plant.col,
        );
        if (targets.length > 0) {
          this.projectiles.push(new Projectile(plant.row, plant.col + 0.8));
          plant.timer = 0;
        }
      }
    }
    for (const zombie of this.zombies) {
      zombie.x -= 0.45 * dt;
    }
    for (const projectile of this.projectiles) {
      projectile.x += 6.0 * dt;
    }
    const remainingProjectiles = [];
    for (const projectile of this.projectiles) {
      const hit = this.zombies.find(
        (zombie) =>
          zombie.row === projectile.row &&
          Math.abs(zombie.x - projectile.x) < 0.45,
      );
      if (hit) {
        hit.hp -= 1;
      } else if (projectile.x <= COLS + 1) {
        remainingProjectiles.push(projectile);
      }
    }
    this.projectiles = remainingProjectiles;
    const survivingZombies = [];
    for (const zombie of this.zombies) {
      if (zombie.hp <= 0) {
        continue;
      }
      if (zombie.x < 0) {
        this.lives -= 1;
        continue;
      }
      survivingZombies.push(zombie);
    }
    this.zombies = survivingZombies;
    if (this.lives <= 0) {
      this.state = "lost";
    } else if (
      this.zombiesSpawned === TOTAL_ZOMBIES &&
      this.zombies.length === 0
    ) {
      this.state = "won";
    }
  }
}

globalThis.PvZ = {
  COLS,
  ROWS,
  TOTAL_ZOMBIES,
  PLANT_COSTS,
  Plant,
  Zombie,
  Projectile,
  Game,
};
})();
