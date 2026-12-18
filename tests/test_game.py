import unittest

from src.game import TOTAL_ZOMBIES, Game, Plant, Projectile, Zombie


class GameTests(unittest.TestCase):
    def test_plant_requires_sun_and_empty_cell(self):
        game = Game()
        game.sun = 0
        self.assertFalse(game.plant("peashooter", 0, 0))
        game.sun = 100
        self.assertTrue(game.plant("peashooter", 0, 0))
        self.assertEqual(game.sun, 0)
        self.assertFalse(game.plant("sunflower", 0, 0))

    def test_sunflower_produces_sun(self):
        game = Game()
        game.sun = 0
        game.plants = [Plant(kind="sunflower", col=0, row=0, timer=4.9)]
        game.update(0.2)
        self.assertEqual(game.sun, 25)

    def test_projectile_kills_zombie(self):
        game = Game()
        game.spawn_timer = 999
        game.zombies = [Zombie(row=0, x=2.0, hp=1)]
        game.projectiles = [Projectile(row=0, x=2.0)]
        game.update(0.01)
        self.assertEqual(game.zombies, [])
        self.assertEqual(game.projectiles, [])

    def test_zombie_reaching_left_costs_life(self):
        game = Game()
        game.spawn_timer = 999
        game.zombies = [Zombie(row=0, x=0.01)]
        game.update(0.1)
        self.assertEqual(game.lives, 2)

    def test_win_after_last_zombie(self):
        game = Game()
        game.zombies_spawned = TOTAL_ZOMBIES
        game.update(0.01)
        self.assertEqual(game.state, "won")

    def test_lose_when_lives_run_out(self):
        game = Game()
        game.spawn_timer = 999
        game.lives = 1
        game.zombies = [Zombie(row=0, x=0.01)]
        game.update(0.1)
        self.assertEqual(game.state, "lost")


if __name__ == "__main__":
    unittest.main()
