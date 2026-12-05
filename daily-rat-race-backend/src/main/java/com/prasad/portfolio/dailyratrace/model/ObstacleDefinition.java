package com.prasad.portfolio.dailyratrace.model;

public record ObstacleDefinition(
        String id,
        String category,
        String title,
        String actionHint,
        String gameOverMessage,
        String colorHex,
        String emoji
) {}
