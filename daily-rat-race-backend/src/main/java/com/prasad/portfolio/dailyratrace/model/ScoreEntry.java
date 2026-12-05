package com.prasad.portfolio.dailyratrace.model;

import java.time.Instant;

public record ScoreEntry(
        String playerName,
        int score,
        int distanceMeters,
        int coinsCollected,
        String defeatedBy,
        Instant recordedAt
) {}
