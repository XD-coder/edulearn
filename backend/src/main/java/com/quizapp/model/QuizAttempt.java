package com.quizapp.model;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuizAttempt {
    private Long id;
    private Long quizId;
    private Long studentId;
    private Integer score;
    private Integer totalPoints;
    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;

    // Transient fields
    private String quizTitle;
    private String studentName;
}
