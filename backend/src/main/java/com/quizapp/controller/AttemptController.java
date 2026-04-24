package com.quizapp.controller;

import com.quizapp.dto.AttemptDto;
import com.quizapp.model.AttemptAnswer;
import com.quizapp.model.QuizAttempt;
import com.quizapp.security.UserPrincipal;
import com.quizapp.service.AttemptService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/attempts")
@RequiredArgsConstructor
@PreAuthorize("hasRole('STUDENT')")
public class AttemptController {

    private final AttemptService attemptService;

    @PostMapping("/start/{quizId}")
    public ResponseEntity<QuizAttempt> start(@PathVariable Long quizId,
                                              @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(attemptService.startAttempt(quizId, principal.getUserId()));
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<QuizAttempt> submit(@PathVariable Long id,
                                               @RequestBody AttemptDto.SubmitRequest request,
                                               @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(attemptService.submitAttempt(id, request, principal.getUserId()));
    }

    @GetMapping("/my")
    public ResponseEntity<List<QuizAttempt>> myAttempts(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(attemptService.getStudentAttempts(principal.getUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<QuizAttempt> getAttempt(@PathVariable Long id,
                                                   @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(attemptService.getAttemptDetail(id, principal.getUserId()));
    }

    @GetMapping("/{id}/answers")
    public ResponseEntity<List<AttemptAnswer>> getAnswers(@PathVariable Long id,
                                                           @AuthenticationPrincipal UserPrincipal principal) {
        attemptService.getAttemptDetail(id, principal.getUserId()); // verify access
        return ResponseEntity.ok(attemptService.getAttemptAnswers(id));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(attemptService.getStudentStats(principal.getUserId()));
    }
}
