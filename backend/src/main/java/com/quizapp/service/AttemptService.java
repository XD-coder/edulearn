package com.quizapp.service;

import com.quizapp.dto.AttemptDto;
import com.quizapp.exception.BadRequestException;
import com.quizapp.exception.ForbiddenException;
import com.quizapp.exception.ResourceNotFoundException;
import com.quizapp.model.*;
import com.quizapp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttemptService {

    private final QuizAttemptRepository attemptRepository;
    private final AttemptAnswerRepository answerRepository;
    private final QuestionRepository questionRepository;
    private final QuizRepository quizRepository;

    public QuizAttempt startAttempt(Long quizId, Long studentId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));

        if (!quiz.isPublished()) {
            throw new BadRequestException("Quiz is not available");
        }

        if (attemptRepository.hasStudentAttempted(quizId, studentId)) {
            throw new BadRequestException("You have already attempted this quiz");
        }

        QuizAttempt attempt = QuizAttempt.builder()
                .quizId(quizId)
                .studentId(studentId)
                .build();

        return attemptRepository.save(attempt);
    }

    @Transactional
    public QuizAttempt submitAttempt(Long attemptId, AttemptDto.SubmitRequest request, Long studentId) {
        QuizAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResourceNotFoundException("Attempt not found"));

        if (!attempt.getStudentId().equals(studentId)) {
            throw new ForbiddenException("Not your attempt");
        }

        if (attempt.getSubmittedAt() != null) {
            throw new BadRequestException("Attempt already submitted");
        }

        List<Question> questions = questionRepository.findByQuizId(attempt.getQuizId());
        Map<Long, Question> questionMap = questions.stream()
                .collect(Collectors.toMap(Question::getId, Function.identity()));

        int totalPoints = questions.stream().mapToInt(Question::getPoints).sum();
        int score = 0;

        List<AttemptAnswer> answers = new ArrayList<>();
        for (AttemptDto.AnswerSubmission sub : request.getAnswers()) {
            Question question = questionMap.get(sub.getQuestionId());
            if (question == null) continue;

            boolean correct = question.getCorrectOption().equals(sub.getSelectedOption());
            if (correct) score += question.getPoints();

            answers.add(AttemptAnswer.builder()
                    .attemptId(attemptId)
                    .questionId(sub.getQuestionId())
                    .selectedOption(sub.getSelectedOption())
                    .correct(correct)
                    .build());
        }

        answerRepository.saveAll(answers);
        attemptRepository.submitAttempt(attemptId, score, totalPoints);

        attempt.setScore(score);
        attempt.setTotalPoints(totalPoints);
        return attempt;
    }

    public List<QuizAttempt> getStudentAttempts(Long studentId) {
        return attemptRepository.findByStudentId(studentId);
    }

    public QuizAttempt getAttemptDetail(Long attemptId, Long userId) {
        QuizAttempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResourceNotFoundException("Attempt not found"));

        if (!attempt.getStudentId().equals(userId)) {
            Quiz quiz = quizRepository.findById(attempt.getQuizId())
                    .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));
            if (!quiz.getInstructorId().equals(userId)) {
                throw new ForbiddenException("Access denied");
            }
        }

        return attempt;
    }

    public List<AttemptAnswer> getAttemptAnswers(Long attemptId) {
        return answerRepository.findByAttemptId(attemptId);
    }

    public Map<String, Object> getStudentStats(Long studentId) {
        int totalAttempts = attemptRepository.countByStudentId(studentId);
        Double avgScore = attemptRepository.averageScoreByStudentId(studentId);
        return Map.of(
                "totalAttempts", totalAttempts,
                "averageScore", avgScore != null ? Math.round(avgScore * 100.0) / 100.0 : 0
        );
    }
}
