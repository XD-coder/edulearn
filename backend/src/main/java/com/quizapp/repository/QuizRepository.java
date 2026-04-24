package com.quizapp.repository;

import com.quizapp.model.Quiz;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.sql.Types;
import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class QuizRepository {

    private final JdbcTemplate jdbc;

    private final RowMapper<Quiz> rowMapper = (rs, rowNum) -> Quiz.builder()
            .id(rs.getLong("id"))
            .title(rs.getString("title"))
            .description(rs.getString("description"))
            .instructorId(rs.getLong("instructor_id"))
            .timeLimitMinutes(rs.getObject("time_limit_minutes", Integer.class))
            .published(rs.getBoolean("published"))
            .createdAt(rs.getTimestamp("created_at").toLocalDateTime())
            .build();

    public Quiz save(Quiz quiz) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO quizzes (title, description, instructor_id, time_limit_minutes, published) VALUES (?, ?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS
            );
            ps.setString(1, quiz.getTitle());
            ps.setString(2, quiz.getDescription());
            ps.setLong(3, quiz.getInstructorId());
            if (quiz.getTimeLimitMinutes() != null) {
                ps.setInt(4, quiz.getTimeLimitMinutes());
            } else {
                ps.setNull(4, Types.INTEGER);
            }
            ps.setBoolean(5, quiz.isPublished());
            return ps;
        }, keyHolder);
        quiz.setId((Long) keyHolder.getKeys().get("id"));
        quiz.setCreatedAt(((Timestamp) keyHolder.getKeys().get("created_at")).toLocalDateTime());
        return quiz;
    }

    public void update(Quiz quiz) {
        jdbc.update(
                "UPDATE quizzes SET title = ?, description = ?, time_limit_minutes = ?, published = ? WHERE id = ?",
                quiz.getTitle(), quiz.getDescription(), quiz.getTimeLimitMinutes(), quiz.isPublished(), quiz.getId()
        );
    }

    public Optional<Quiz> findById(Long id) {
        List<Quiz> quizzes = jdbc.query("SELECT * FROM quizzes WHERE id = ?", rowMapper, id);
        return quizzes.stream().findFirst();
    }

    public List<Quiz> findByInstructorId(Long instructorId) {
        return jdbc.query(
                "SELECT q.*, u.full_name AS instructor_name, " +
                "(SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) AS question_count " +
                "FROM quizzes q JOIN users u ON q.instructor_id = u.id WHERE q.instructor_id = ? ORDER BY q.created_at DESC",
                (rs, rowNum) -> {
                    Quiz q = rowMapper.mapRow(rs, rowNum);
                    q.setInstructorName(rs.getString("instructor_name"));
                    q.setQuestionCount(rs.getInt("question_count"));
                    return q;
                },
                instructorId
        );
    }

    public List<Quiz> findPublished() {
        return jdbc.query(
                "SELECT q.*, u.full_name AS instructor_name, " +
                "(SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) AS question_count " +
                "FROM quizzes q JOIN users u ON q.instructor_id = u.id WHERE q.published = true ORDER BY q.created_at DESC",
                (rs, rowNum) -> {
                    Quiz q = rowMapper.mapRow(rs, rowNum);
                    q.setInstructorName(rs.getString("instructor_name"));
                    q.setQuestionCount(rs.getInt("question_count"));
                    return q;
                }
        );
    }

    public void deleteById(Long id) {
        jdbc.update("DELETE FROM quizzes WHERE id = ?", id);
    }

    public void publish(Long id, boolean published) {
        jdbc.update("UPDATE quizzes SET published = ? WHERE id = ?", published, id);
    }
}
