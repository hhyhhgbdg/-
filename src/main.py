import math

import pygame

from game import COLS, PLANT_COSTS, ROWS, TOTAL_ZOMBIES, Game

WIDTH, HEIGHT = 900, 540
GRID_X, GRID_Y = 45, 80
CELL_W, CELL_H = 90, 70
TOOLBAR_Y = 440


def cell_rect(col, row):
    return pygame.Rect(
        GRID_X + col * CELL_W,
        GRID_Y + row * CELL_H,
        CELL_W,
        CELL_H,
    )


def draw_text(screen, font, text, position, color=(255, 255, 255)):
    screen.blit(font.render(text, True, color), position)


def draw_button(screen, font, rect, text, active):
    color = (70, 110, 190) if active else (70, 70, 70)
    pygame.draw.rect(screen, color, rect, border_radius=8)
    pygame.draw.rect(screen, (210, 210, 210), rect, 2, border_radius=8)
    label = font.render(text, True, (255, 255, 255))
    screen.blit(label, label.get_rect(center=rect.center))


def draw_sunflower(screen, x, y):
    pygame.draw.rect(screen, (50, 120, 50), (x - 4, y, 8, 25))
    for angle in range(0, 360, 45):
        radians = math.radians(angle)
        petal_x = x + int(18 * math.cos(radians))
        petal_y = y - 5 + int(18 * math.sin(radians))
        pygame.draw.circle(screen, (250, 210, 60), (petal_x, petal_y), 8)
    pygame.draw.circle(screen, (120, 75, 30), (x, y - 5), 10)


def draw_peashooter(screen, x, y):
    pygame.draw.rect(
        screen,
        (40, 130, 60),
        (x - 25, y - 15, 45, 35),
        border_radius=8,
    )
    pygame.draw.rect(
        screen,
        (40, 130, 60),
        (x + 10, y - 8, 25, 12),
        border_radius=4,
    )
    pygame.draw.circle(screen, (20, 80, 40), (x - 10, y + 2), 5)


def draw_zombie(screen, x, y):
    pygame.draw.rect(
        screen,
        (90, 160, 80),
        (x - 25, y - 25, 50, 50),
        border_radius=10,
    )
    pygame.draw.circle(screen, (255, 255, 255), (x - 10, y - 8), 6)
    pygame.draw.circle(screen, (255, 255, 255), (x + 10, y - 8), 6)
    pygame.draw.circle(screen, (20, 20, 20), (x - 10, y - 8), 2)
    pygame.draw.circle(screen, (20, 20, 20), (x + 10, y - 8), 2)
    pygame.draw.line(screen, (30, 80, 30), (x - 15, y + 15), (x + 15, y + 15), 3)


def draw(screen, game, selected, font, big_font):
    screen.fill((20, 25, 35))
    pygame.draw.rect(screen, (25, 35, 55), (0, 0, WIDTH, 70))
    draw_text(screen, font, f"SUN: {game.sun}", (20, 22))
    draw_text(screen, font, f"LIVES: {game.lives}", (220, 22))
    remaining = TOTAL_ZOMBIES - game.zombies_spawned + len(game.zombies)
    draw_text(screen, font, f"ZOMBIES: {remaining}", (450, 22))
    for row in range(ROWS):
        for col in range(COLS):
            color = (76, 175, 80) if (row + col) % 2 == 0 else (67, 160, 71)
            pygame.draw.rect(screen, color, cell_rect(col, row))
            pygame.draw.rect(screen, (56, 142, 60), cell_rect(col, row), 1)
    for plant in game.plants:
        x = GRID_X + plant.col * CELL_W + CELL_W // 2
        y = GRID_Y + plant.row * CELL_H + CELL_H // 2
        if plant.kind == "sunflower":
            draw_sunflower(screen, x, y)
        else:
            draw_peashooter(screen, x, y)
    for zombie in game.zombies:
        x = int(GRID_X + zombie.x * CELL_W)
        y = GRID_Y + zombie.row * CELL_H + CELL_H // 2
        draw_zombie(screen, x, y)
    for projectile in game.projectiles:
        x = int(GRID_X + projectile.x * CELL_W)
        y = GRID_Y + projectile.row * CELL_H + CELL_H // 2
        pygame.draw.circle(screen, (250, 220, 60), (x, y), 6)
    pygame.draw.rect(screen, (45, 45, 45), (0, TOOLBAR_Y, WIDTH, HEIGHT - TOOLBAR_Y))
    sunflower_rect = pygame.Rect(45, 455, 260, 60)
    peashooter_rect = pygame.Rect(320, 455, 280, 60)
    draw_button(
        screen,
        font,
        sunflower_rect,
        f"1 SUNFLOWER {PLANT_COSTS['sunflower']}",
        selected == "sunflower",
    )
    draw_button(
        screen,
        font,
        peashooter_rect,
        f"2 PEASHOOTER {PLANT_COSTS['peashooter']}",
        selected == "peashooter",
    )
    draw_text(screen, font, "R: restart  ESC: quit", (630, 475))
    if game.state != "playing":
        overlay = pygame.Surface((WIDTH, HEIGHT), pygame.SRCALPHA)
        overlay.fill((0, 0, 0, 150))
        screen.blit(overlay, (0, 0))
        title = "YOU WIN!" if game.state == "won" else "GAME OVER!"
        label = big_font.render(title, True, (255, 255, 255))
        screen.blit(label, label.get_rect(center=(WIDTH // 2, HEIGHT // 2 - 30)))
        hint = font.render("R: restart  ESC: quit", True, (255, 255, 255))
        screen.blit(hint, hint.get_rect(center=(WIDTH // 2, HEIGHT // 2 + 30)))


def main():
    pygame.init()
    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    pygame.display.set_caption("My PvZ")
    clock = pygame.time.Clock()
    font = pygame.font.Font(None, 28)
    big_font = pygame.font.Font(None, 64)
    game = Game()
    selected = "sunflower"
    running = True
    while running:
        dt = min(clock.tick(60) / 1000, 0.05)
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
            elif event.type == pygame.KEYDOWN:
                if event.key == pygame.K_ESCAPE:
                    running = False
                elif event.key == pygame.K_r:
                    game.reset()
                elif event.key == pygame.K_1:
                    selected = "sunflower"
                elif event.key == pygame.K_2:
                    selected = "peashooter"
            elif event.type == pygame.MOUSEBUTTONDOWN and event.button == 1:
                x, y = event.pos
                if 455 <= y <= 515 and 45 <= x <= 305:
                    selected = "sunflower"
                elif 455 <= y <= 515 and 320 <= x <= 600:
                    selected = "peashooter"
                elif (
                    GRID_X <= x < GRID_X + COLS * CELL_W
                    and GRID_Y <= y < GRID_Y + ROWS * CELL_H
                ):
                    col = (x - GRID_X) // CELL_W
                    row = (y - GRID_Y) // CELL_H
                    game.plant(selected, col, row)
        game.update(dt)
        draw(screen, game, selected, font, big_font)
        pygame.display.flip()
    pygame.quit()


if __name__ == "__main__":
    main()
