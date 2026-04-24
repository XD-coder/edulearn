package com.quizapp.repository;

import com.quizapp.model.Question;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class QuestionRepository {

    private final JdbcTemplate jdbc;

    private final RowMapper<Question> rowMapper = (rs, rowNum) -> Question.builder()
            .id(rs.getLong("id"))
            .quizId(rs.getLong("quiz_id"))
            .text(rs.getString("text"))
            .optionA(rs.getString("option_a"))
            .optionB(rs.getString("option_b"))
            .optionC(rs.getString("option_c"))
            .optionD(rs.getString("option_d"))
            .correctOption(rs.getString("correct_option"))
            .points(rs.getInt("points"))
            .sortOrder(rs.getInt("sort_order"))
            .build();

    public Question save(Question q) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO questions (quiz_id, text, option_a, option_b, option_c, option_d, correct_option, points, sort_order) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS
            );
            ps.setLong(1, q.getQuizId());
            ps.setString(2, q.getText());
            ps.setString(3, q.getOptionA());
            ps.setString(4, q.getOptionB());
            ps.setString(5, q.getOptionC());
            ps.setString(6, q.getOptionD());
            ps.setString(7, q.getCorrectOption());
            ps.setInt(8, q.getPoints());
            ps.setInt(9, q.getSortOrder());
            return ps;
        }, keyHolder);
        q.setId((Long) keyHolder.getKeys().get("id"));
        return q;
    }

    public void update(Question q) {
        jdbc.update(
                "UPDATE questions SET text = ?, option_a = ?, option_b = ?, option_c = ?, option_d = ?, correct_option = ?, points = ?, sort_order = ? WHERE id = ?",
                q.getText(), q.getOptionA(), q.getOptionB(), q.getOptionC(), q.getOptionD(),
                q.getCorrectOption(), q.getPoints(), q.getSortOrder(), q.getId()
        );
    }

    public List<Question> findByQuizId(Long quizId) {
        return jdbc.query("SELECT * FROM questions WHERE quiz_id = ? ORDER BY sort_order", rowMapper, quizId);
    }

    public Optional<Question> findById(Long id) {
        List<Question> questions = jdbc.query("SELECT * FROM questions WHERE id = ?", rowMapper, id);
        return questions.stream().findFirst();
    }

    public void deleteById(Long id) {
        jdbc.update("DELETE FROM questions WHERE id = ?", id);
    }

    public int countByQuizId(Long quizId) {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM questions WHERE quiz_id = ?", Integer.class, quizId);
        return count != null ? count : 0;
    }

    public int sumPointsByQuizId(Long quizId) {
        Integer sum = jdbc.queryForObject("SELECT COALESCE(SUM(points), 0) FROM questions WHERE quiz_id = ?", Integer.class, quizId);
        return sum != null ? sum : 0;
    }
}
