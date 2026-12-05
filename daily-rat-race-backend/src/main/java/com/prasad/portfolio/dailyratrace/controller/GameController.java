package com.prasad.portfolio.dailyratrace.controller;

import com.prasad.portfolio.dailyratrace.model.ObstacleDefinition;
import com.prasad.portfolio.dailyratrace.model.ScoreEntry;
import com.prasad.portfolio.dailyratrace.service.GameService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/game")
@CrossOrigin(origins = {"http://localhost:3000", "https://prasad-software.vercel.app"})
public class GameController {

    private final GameService gameService;

    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "UP", "game", "Daily Rat Race"));
    }

    @GetMapping("/config")
    public ResponseEntity<Map<String, Object>> getGameConfig() {
        List<ObstacleDefinition> obstacles = gameService.getObstacles();
        return ResponseEntity.ok(Map.of(
                "title", "Daily Rat Race",
                "baseSpeed", 1.0,
                "maxSpeedMultiplier", 2.4,
                "obstacles", obstacles
        ));
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<ScoreEntry>> getLeaderboard() {
        return ResponseEntity.ok(gameService.getTopScores());
    }

    public record ScoreRequest(
            String playerName,
            int score,
            int distanceMeters,
            int coinsCollected,
            String defeatedBy
    ) {}

    @PostMapping("/score")
    public ResponseEntity<ScoreEntry> submitScore(@RequestBody ScoreRequest request) {
        ScoreEntry saved = gameService.recordScore(
                request.playerName(),
                request.score(),
                request.distanceMeters(),
                request.coinsCollected(),
                request.defeatedBy()
        );
        return ResponseEntity.ok(saved);
    }
}
