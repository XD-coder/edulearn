package com.quizapp.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.*;

import java.util.List;

public class AttemptDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubmitRequest {
        private List<AnswerSubmission> answers;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AnswerSubmission {
        @NotNull
        private Long questionId;

        @Pattern(regexp = "[ABCD]")
        private String selectedOption;
    }
}
