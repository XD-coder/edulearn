package com.quizapp.controller;

import com.quizapp.dto.QuestionDto;
import com.quizapp.dto.QuizDto;
import com.quizapp.model.Question;
import com.quizapp.model.Quiz;
import com.quizapp.security.UserPrincipal;
import com.quizapp.service.QuestionService;
import com.quizapp.service.QuizService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/quizzes")
@RequiredArgsConstructor
public class QuizController {

    private final QuizService quizService;
    private final QuestionService questionService;

    // ---- Instructor endpoints ----

    @PostMapping
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<Quiz> create(@Valid @RequestBody QuizDto.CreateRequest request,
                                       @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(quizService.create(request, principal.getUserId()));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<List<Quiz>> getMyQuizzes(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(quizService.getByInstructor(principal.getUserId()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<Quiz> update(@PathVariable Long id,
                                       @Valid @RequestBody QuizDto.UpdateRequest request,
                                       @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(quizService.update(id, request, principal.getUserId()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                       @AuthenticationPrincipal UserPrincipal principal) {
        quizService.delete(id, principal.getUserId());
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/publish")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<Map<String, String>> publish(@PathVariable Long id,
                                                        @RequestBody Map<String, Boolean> body,
                                                        @AuthenticationPrincipal UserPrincipal principal) {
        boolean published = body.getOrDefault("published", true);
        quizService.publish(id, published, principal.getUserId());
        return ResponseEntity.ok(Map.of("message", published ? "Quiz published" : "Quiz unpublished"));
    }

    // ---- Questions under a quiz ----

    @PostMapping("/{quizId}/questions")
    @PreAuthorize("hasRole('INSTRUCTOR')")
    public ResponseEntity<Question> addQuestion(@PathVariable Long quizId,
                                                 @Valid @RequestBody QuestionDto.Request request,
                                                 @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(questionService.addToQuiz(quizId, request, principal.getUserId()));
    }

    @GetMapping("/{quizId}/questions")
    public ResponseEntity<List<Question>> getQuestions(@PathVariable Long quizId) {
        return ResponseEntity.ok(questionService.getByQuiz(quizId));
    }

    // ---- Shared ----

    @GetMapping("/{id}")
    public ResponseEntity<Quiz> getById(@PathVariable Long id) {
        return ResponseEntity.ok(quizService.getById(id));
    }

    @GetMapping("/available")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<Quiz>> getAvailable() {
        return ResponseEntity.ok(quizService.getAvailable());
    }
}
