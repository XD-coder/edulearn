package com.quizapp.repository;

import com.quizapp.model.QuizAttempt;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class QuizAttemptRepository {

    private final JdbcTemplate jdbc;

    private final RowMapper<QuizAttempt> rowMapper = (rs, rowNum) -> QuizAttempt.builder()
            .id(rs.getLong("id"))
            .quizId(rs.getLong("quiz_id"))
            .studentId(rs.getLong("student_id"))
            .score(rs.getObject("score", Integer.class))
            .totalPoints(rs.getObject("total_points", Integer.class))
            .startedAt(rs.getTimestamp("started_at").toLocalDateTime())
            .submittedAt(rs.getTimestamp("submitted_at") != null ? rs.getTimestamp("submitted_at").toLocalDateTime() : null)
            .build();

    public QuizAttempt save(QuizAttempt attempt) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO quiz_attempts (quiz_id, student_id) VALUES (?, ?)",
                    Statement.RETURN_GENERATED_KEYS
            );
            ps.setLong(1, attempt.getQuizId());
            ps.setLong(2, attempt.getStudentId());
            return ps;
        }, keyHolder);
        attempt.setId((Long) keyHolder.getKeys().get("id"));
        attempt.setStartedAt(((Timestamp) keyHolder.getKeys().get("started_at")).toLocalDateTime());
        return attempt;
    }

    public void submitAttempt(Long attemptId, int score, int totalPoints) {
        jdbc.update(
                "UPDATE quiz_attempts SET score = ?, total_points = ?, submitted_at = NOW() WHERE id = ?",
                score, totalPoints, attemptId
        );
    }

    public Optional<QuizAttempt> findById(Long id) {
        List<QuizAttempt> attempts = jdbc.query("SELECT * FROM quiz_attempts WHERE id = ?", rowMapper, id);
        return attempts.stream().findFirst();
    }

    public List<QuizAttempt> findByStudentId(Long studentId) {
        return jdbc.query(
                "SELECT qa.*, q.title AS quiz_title FROM quiz_attempts qa " +
                "JOIN quizzes q ON qa.quiz_id = q.id WHERE qa.student_id = ? ORDER BY qa.started_at DESC",
                (rs, rowNum) -> {
                    QuizAttempt a = rowMapper.mapRow(rs, rowNum);
                    a.setQuizTitle(rs.getString("quiz_title"));
                    return a;
                },
                studentId
        );
    }

    public List<QuizAttempt> findByQuizIdIn(List<Long> quizIds) {
        if (quizIds.isEmpty()) return List.of();
        String placeholders = String.join(",", quizIds.stream().map(id -> "?").toList());
        return jdbc.query(
                "SELECT qa.*, q.title AS quiz_title, u.full_name AS student_name " +
                "FROM quiz_attempts qa JOIN quizzes q ON qa.quiz_id = q.id " +
                "JOIN users u ON qa.student_id = u.id " +
                "WHERE qa.quiz_id IN (" + placeholders + ") ORDER BY qa.started_at DESC",
                (rs, rowNum) -> {
                    QuizAttempt a = rowMapper.mapRow(rs, rowNum);
                    a.setQuizTitle(rs.getString("quiz_title"));
                    a.setStudentName(rs.getString("student_name"));
                    return a;
                },
                quizIds.toArray()
        );
    }

    public boolean hasStudentAttempted(Long quizId, Long studentId) {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM quiz_attempts WHERE quiz_id = ? AND student_id = ?",
                Integer.class, quizId, studentId
        );
        return count != null && count > 0;
    }

    public int countByStudentId(Long studentId) {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM quiz_attempts WHERE student_id = ? AND submitted_at IS NOT NULL", Integer.class, studentId);
        return count != null ? count : 0;
    }

    public Double averageScoreByStudentId(Long studentId) {
        return jdbc.queryForObject(
                "SELECT COALESCE(AVG(score * 100.0 / NULLIF(total_points, 0)), 0) FROM quiz_attempts WHERE student_id = ? AND submitted_at IS NOT NULL",
                Double.class, studentId
        );
    }
}
