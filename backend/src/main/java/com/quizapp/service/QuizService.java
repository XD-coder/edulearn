package com.quizapp.service;

import com.quizapp.dto.QuizDto;
import com.quizapp.exception.ForbiddenException;
import com.quizapp.exception.ResourceNotFoundException;
import com.quizapp.model.Quiz;
import com.quizapp.repository.QuizRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class QuizService {

    private final QuizRepository quizRepository;

    public Quiz create(QuizDto.CreateRequest request, Long instructorId) {
        Quiz quiz = Quiz.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .instructorId(instructorId)
                .timeLimitMinutes(request.getTimeLimitMinutes())
                .published(false)
                .build();
        return quizRepository.save(quiz);
    }

    public Quiz update(Long quizId, QuizDto.UpdateRequest request, Long instructorId) {
        Quiz quiz = getQuizAndVerifyOwner(quizId, instructorId);
        quiz.setTitle(request.getTitle());
        quiz.setDescription(request.getDescription());
        quiz.setTimeLimitMinutes(request.getTimeLimitMinutes());
        quizRepository.update(quiz);
        return quiz;
    }

    public void delete(Long quizId, Long instructorId) {
        getQuizAndVerifyOwner(quizId, instructorId);
        quizRepository.deleteById(quizId);
    }

    public void publish(Long quizId, boolean published, Long instructorId) {
        getQuizAndVerifyOwner(quizId, instructorId);
        quizRepository.publish(quizId, published);
    }

    public Quiz getById(Long id) {
        return quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));
    }

    public List<Quiz> getByInstructor(Long instructorId) {
        return quizRepository.findByInstructorId(instructorId);
    }

    public List<Quiz> getAvailable() {
        return quizRepository.findPublished();
    }

    private Quiz getQuizAndVerifyOwner(Long quizId, Long instructorId) {
        Quiz quiz = getById(quizId);
        if (!quiz.getInstructorId().equals(instructorId)) {
            throw new ForbiddenException("You don't own this quiz");
        }
        return quiz;
    }
}
