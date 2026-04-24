package com.quizapp.model;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Quiz {
    private Long id;
    private String title;
    private String description;
    private Long instructorId;
    private Integer timeLimitMinutes;
    private boolean published;
    private LocalDateTime createdAt;

    // Transient fields for API responses
    private String instructorName;
    private int questionCount;
}
