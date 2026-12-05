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
                    "Inflation +18%",
                    "SLIDE or SWITCH",
                    "Crushed by sky-high Inflation & Groceries Bill!",
                    "#f59e0b",
                    "📈"
            ),
            new ObstacleDefinition(
                    "natural-disaster",
                    "DISASTER",
                    "Monsoon Flood",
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
            ),
            new ObstacleDefinition(
                    "traffic-jam",
                    "TRAFFIC",
                    "Peak-Hour Traffic",
                    "JUMP or SWITCH",
                    "Trapped in a 2-hour Bumper-to-Bumper Traffic Jam!",
                    "#f97316",
                    "🚕"
            ),
            new ObstacleDefinition(
                    "tax-notice",
                    "TAX",
                    "Surprise TDS & Tax",
                    "SLIDE or SWITCH",
                    "Ambushed by Year-End Tax & TDS Deduction!",
                    "#8b5cf6",
                    "🧾"
            ),
            new ObstacleDefinition(
                    "late-email",
                    "DEADLINE",
                    "11:59 PM 'Urgent' Mail",
                    "SLIDE or SWITCH",
                    "Hit by a late-night 'Urgent Plz Fix Today' Email!",
                    "#06b6d4",
                    "📧"
            ),
            new ObstacleDefinition(
                    "power-cut",
                    "DISASTER",
                    "Power Cut & Wi-Fi Drop",
                    "JUMP or SWITCH",
                    "Disconnected by a Power Cut right during a live demo!",
                    "#6366f1",
                    "⚡"
            ),
            new ObstacleDefinition(
                    "bad-neighbours",
                    "NEIGHBOURS",
                    "Bad Neighbours",
                    "SLIDE or SWITCH",
                    "Dragged into a 45-minute Parking Argument by Bad Neighbours!",
                    "#a855f7",
                    "🗣️"
            ),
            new ObstacleDefinition(
                    "tyre-puncture",
                    "COMMUTE",
                    "Tyre Puncture",
                    "JUMP or SWITCH",
                    "Stranded with a Flat Tyre right before an important meeting!",
                    "#64748b",
                    "🛞"
            ),
            new ObstacleDefinition(
                    "train-cancelled",
                    "COMMUTE",
                    "Local Train Cancelled",
                    "JUMP or SWITCH",
                    "Local Train Cancelled during peak monsoon rush!",
                    "#0284c7",
                    "🚆"
            ),
            new ObstacleDefinition(
                    "theft",
                    "THEFT",
                    "Pickpocket / Theft",
                    "JUMP or SWITCH",
                    "Wallet & Earphones stolen in the crowded evening rush!",
                    "#dc2626",
                    "🕵️"
            ),
            new ObstacleDefinition(
                    "overtime",
                    "OVERTIME",
                    "Weekend Overtime",
                    "SLIDE or SWITCH",
                    "Trapped in unpaid Weekend Overtime while everyone else is out!",
                    "#be123c",
                    "⏰"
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
