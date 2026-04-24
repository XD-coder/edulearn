package com.quizapp.service;

import com.quizapp.dto.QuestionDto;
import com.quizapp.exception.ForbiddenException;
import com.quizapp.exception.ResourceNotFoundException;
import com.quizapp.model.Question;
import com.quizapp.model.Quiz;
import com.quizapp.repository.QuestionRepository;
import com.quizapp.repository.QuizRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final QuizRepository quizRepository;

    public Question addToQuiz(Long quizId, QuestionDto.Request request, Long instructorId) {
        verifyQuizOwner(quizId, instructorId);

        Question question = Question.builder()
                .quizId(quizId)
                .text(request.getText())
                .optionA(request.getOptionA())
                .optionB(request.getOptionB())
                .optionC(request.getOptionC())
                .optionD(request.getOptionD())
                .correctOption(request.getCorrectOption())
                .points(request.getPoints())
                .sortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0)
                .build();

        return questionRepository.save(question);
    }

    public Question update(Long questionId, QuestionDto.Request request, Long instructorId) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));
        verifyQuizOwner(question.getQuizId(), instructorId);

        question.setText(request.getText());
        question.setOptionA(request.getOptionA());
        question.setOptionB(request.getOptionB());
        question.setOptionC(request.getOptionC());
        question.setOptionD(request.getOptionD());
        question.setCorrectOption(request.getCorrectOption());
        question.setPoints(request.getPoints());
        question.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : question.getSortOrder());

        questionRepository.update(question);
        return question;
    }

    public void delete(Long questionId, Long instructorId) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));
        verifyQuizOwner(question.getQuizId(), instructorId);
        questionRepository.deleteById(questionId);
    }

    public List<Question> getByQuiz(Long quizId) {
        return questionRepository.findByQuizId(quizId);
    }

    private void verifyQuizOwner(Long quizId, Long instructorId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));
        if (!quiz.getInstructorId().equals(instructorId)) {
            throw new ForbiddenException("You don't own this quiz");
        }
    }
}
