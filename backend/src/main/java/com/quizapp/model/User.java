package com.quizapp.model;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    private Long id;
    private String email;
    private String password;
    private String fullName;
    private Role role;
    private LocalDateTime createdAt;
}
