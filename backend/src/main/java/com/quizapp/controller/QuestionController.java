package com.quizapp.controller;

import com.quizapp.dto.QuestionDto;
import com.quizapp.model.Question;
import com.quizapp.security.UserPrincipal;
import com.quizapp.service.QuestionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/questions")
@RequiredArgsConstructor
public class QuestionController {

    private final QuestionService questionService;

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<Question> update(@PathVariable Long id,
                                            @Valid @RequestBody QuestionDto.Request request,
                                            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(questionService.update(id, request, principal.getUserId()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                        @AuthenticationPrincipal UserPrincipal principal) {
        questionService.delete(id, principal.getUserId());
        return ResponseEntity.noContent().build();
    }
}
