package com.quizapp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

public class QuizDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateRequest {
        @NotBlank @Size(max = 255)
        private String title;

        private String description;

        private Integer timeLimitMinutes;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateRequest {
        @NotBlank @Size(max = 255)
        private String title;

        private String description;

        private Integer timeLimitMinutes;
    }
}
