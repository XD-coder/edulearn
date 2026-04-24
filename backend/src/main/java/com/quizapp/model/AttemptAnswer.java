package com.quizapp.model;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttemptAnswer {
    private Long id;
    private Long attemptId;
    private Long questionId;
    private String selectedOption;
    private boolean correct;
}
