# Daily Rat Race - Java / Spring Boot Backend

REST API backend for the **Daily Rat Race** Temple Run-style endless runner game.

## Tech Stack
- Java 17
- Spring Boot 3.3.5 (Spring Web)

## Run Locally
```bash
mvn spring-boot:run
```

The API starts on `http://localhost:8080`:
- `GET /api/game/health` — Backend health check
- `GET /api/game/config` — Obstacle definitions (Boss, Inflation, Disasters) and speed config
- `GET /api/game/leaderboard` — Top 10 rat race survivors
- `POST /api/game/score` — Submit a run's score and cause of defeat
