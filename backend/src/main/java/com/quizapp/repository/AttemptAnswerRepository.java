package com.quizapp.repository;

import com.quizapp.model.AttemptAnswer;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
@RequiredArgsConstructor
public class AttemptAnswerRepository {

    private final JdbcTemplate jdbc;

    private final RowMapper<AttemptAnswer> rowMapper = (rs, rowNum) -> AttemptAnswer.builder()
            .id(rs.getLong("id"))
            .attemptId(rs.getLong("attempt_id"))
            .questionId(rs.getLong("question_id"))
            .selectedOption(rs.getString("selected_option"))
            .correct(rs.getBoolean("is_correct"))
            .build();

    public void saveAll(List<AttemptAnswer> answers) {
        jdbc.batchUpdate(
                "INSERT INTO attempt_answers (attempt_id, question_id, selected_option, is_correct) VALUES (?, ?, ?, ?)",
                answers,
                answers.size(),
                (ps, answer) -> {
                    ps.setLong(1, answer.getAttemptId());
                    ps.setLong(2, answer.getQuestionId());
                    ps.setString(3, answer.getSelectedOption());
                    ps.setBoolean(4, answer.isCorrect());
                }
        );
    }

    public List<AttemptAnswer> findByAttemptId(Long attemptId) {
        return jdbc.query("SELECT * FROM attempt_answers WHERE attempt_id = ?", rowMapper, attemptId);
    }
}
