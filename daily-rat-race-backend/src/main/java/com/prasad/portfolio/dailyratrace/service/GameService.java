package com.prasad.portfolio.dailyratrace.service;

import com.prasad.portfolio.dailyratrace.model.ObstacleDefinition;
import com.prasad.portfolio.dailyratrace.model.ScoreEntry;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class GameService {

    private final List<ObstacleDefinition> obstacles = List.of(
            new ObstacleDefinition(
                    "angry-boss",
                    "BOSS",
                    "Angry Boss",
                    "JUMP or SWITCH",
                    "Caught by your Boss for surprise Saturday Overtime!",
                    "#ef4444",
                    "👔"
            ),
            new ObstacleDefinition(
                    "inflation-spike",
                    "INFLATION",
                    "Inflation Spike",
                    "SLIDE or SWITCH",
                    "Crushed by sky-high Inflation & Groceries Bill!",
                    "#f59e0b",
                    "📈"
            ),
            new ObstacleDefinition(
                    "natural-disaster",
                    "DISASTER",
                    "Urban Flood / Power Cut",
                    "JUMP or SWITCH",
                    "Stuck in a Monday Monsoon Flood & Traffic Disaster!",
                    "#3b82f6",
                    "🌊"
            ),
            new ObstacleDefinition(
                    "rent-hike",
                    "INFLATION",
                    "Rent & EMI Wall",
                    "SLIDE or SWITCH",
                    "Blocked by an unexpected Rent Hike & EMI Notice!",
                    "#ec4899",
                    "💸"
            )
    );

    private final CopyOnWriteArrayList<ScoreEntry> leaderboard = new CopyOnWriteArrayList<>(List.of(
            new ScoreEntry("Prasad", 1450, 820, 42, "Caught by your Boss for surprise Saturday Overtime!", Instant.now()),
            new ScoreEntry("CommonMan", 980, 560, 28, "Crushed by sky-high Inflation & Groceries Bill!", Instant.now()),
            new ScoreEntry("Rohan", 640, 390, 19, "Stuck in a Monday Monsoon Flood & Traffic Disaster!", Instant.now())
    ));

    public List<ObstacleDefinition> getObstacles() {
        return obstacles;
    }

    public List<ScoreEntry> getTopScores() {
        List<ScoreEntry> sorted = new ArrayList<>(leaderboard);
        sorted.sort(Comparator.comparingInt(ScoreEntry::score).reversed());
        return sorted.stream().limit(10).toList();
    }

    public ScoreEntry recordScore(String playerName, int score, int distanceMeters, int coinsCollected, String defeatedBy) {
        String safeName = (playerName == null || playerName.isBlank()) ? "Common Man" : playerName.trim();
        if (safeName.length() > 24) {
            safeName = safeName.substring(0, 24);
        }
        String safeReason = (defeatedBy == null || defeatedBy.isBlank()) ? "Exhausted by the Rat Race!" : defeatedBy.trim();

        ScoreEntry entry = new ScoreEntry(
                safeName,
                Math.max(0, score),
                Math.max(0, distanceMeters),
                Math.max(0, coinsCollected),
                safeReason,
                Instant.now()
        );
        leaderboard.add(entry);
        return entry;
    }
}
