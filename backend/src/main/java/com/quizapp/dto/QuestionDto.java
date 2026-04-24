package com.quizapp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

public class QuestionDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotBlank
        private String text;

        @NotBlank @Size(max = 500)
        private String optionA;

        @NotBlank @Size(max = 500)
        private String optionB;

        @NotBlank @Size(max = 500)
        private String optionC;

        @NotBlank @Size(max = 500)
        private String optionD;

        @NotBlank @Pattern(regexp = "[ABCD]")
        private String correctOption;

        @NotNull
        private Integer points;

        private Integer sortOrder;
    }
}
