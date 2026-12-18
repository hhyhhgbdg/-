import random
from dataclasses import dataclass

COLS = 9
ROWS = 5
TOTAL_ZOMBIES = 8
PLANT_COSTS = {"sunflower": 50, "peashooter": 100}


@dataclass
class Plant:
    kind: str
    col: int
    row: int
    timer: float = 0.0


@dataclass
class Zombie:
    row: int
    x: float
    hp: int = 3


@dataclass
class Projectile:
    row: int
    x: float


class Game:
    def __init__(self, rng=None):
        self.rng = rng or random.Random()
        self.reset()

    def reset(self):
        self.plants = []
        self.zombies = []
        self.projectiles = []
        self.sun = 150
        self.lives = 3
        self.spawn_timer = 2.0
        self.zombies_spawned = 0
        self.state = "playing"

    def plant(self, kind, col, row):
        if self.state != "playing" or kind not in PLANT_COSTS:
            return False
        if not (0 <= col < COLS and 0 <= row < ROWS):
            return False
        if any(plant.col == col and plant.row == row for plant in self.plants):
            return False
        cost = PLANT_COSTS[kind]
        if self.sun < cost:
            return False
        self.sun -= cost
        self.plants.append(Plant(kind=kind, col=col, row=row))
        return True

    def update(self, dt):
        if self.state != "playing":
            return
        self.spawn_timer -= dt
        if self.spawn_timer <= 0 and self.zombies_spawned < TOTAL_ZOMBIES:
            self.zombies.append(Zombie(row=self.rng.randrange(ROWS), x=COLS + 0.5))
            self.zombies_spawned += 1
            self.spawn_timer = 4.0
        for plant in self.plants:
            plant.timer += dt
            if plant.kind == "sunflower" and plant.timer >= 5.0:
                plant.timer -= 5.0
                self.sun += 25
            elif plant.kind == "peashooter" and plant.timer >= 1.0:
                targets = [
                    zombie
                    for zombie in self.zombies
                    if zombie.row == plant.row and zombie.x > plant.col
                ]
                if targets:
                    self.projectiles.append(
                        Projectile(row=plant.row, x=plant.col + 0.8)
                    )
                    plant.timer = 0.0
        for zombie in self.zombies:
            zombie.x -= 0.45 * dt
        for projectile in self.projectiles:
            projectile.x += 6.0 * dt
        remaining_projectiles = []
        for projectile in self.projectiles:
            hit = next(
                (
                    zombie
                    for zombie in self.zombies
                    if zombie.row == projectile.row
                    and abs(zombie.x - projectile.x) < 0.45
                ),
                None,
            )
            if hit is not None:
                hit.hp -= 1
            elif projectile.x <= COLS + 1:
                remaining_projectiles.append(projectile)
        self.projectiles = remaining_projectiles
        surviving_zombies = []
        for zombie in self.zombies:
            if zombie.hp <= 0:
                continue
            if zombie.x < 0:
                self.lives -= 1
                continue
            surviving_zombies.append(zombie)
        self.zombies = surviving_zombies
        if self.lives <= 0:
            self.state = "lost"
        elif self.zombies_spawned == TOTAL_ZOMBIES and not self.zombies:
            self.state = "won"
