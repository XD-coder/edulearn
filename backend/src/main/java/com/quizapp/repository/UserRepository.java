package com.quizapp.repository;

import com.quizapp.model.Role;
import com.quizapp.model.User;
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
public class UserRepository {

    private final JdbcTemplate jdbc;

    private final RowMapper<User> rowMapper = (rs, rowNum) -> User.builder()
            .id(rs.getLong("id"))
            .email(rs.getString("email"))
            .password(rs.getString("password"))
            .fullName(rs.getString("full_name"))
            .role(Role.valueOf(rs.getString("role")))
            .createdAt(rs.getTimestamp("created_at").toLocalDateTime())
            .build();

    public User save(User user) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO users (email, password, full_name, role) VALUES (?, ?, ?, ?)",
                    Statement.RETURN_GENERATED_KEYS
            );
            ps.setString(1, user.getEmail());
            ps.setString(2, user.getPassword());
            ps.setString(3, user.getFullName());
            ps.setString(4, user.getRole().name());
            return ps;
        }, keyHolder);
        user.setId((Long) keyHolder.getKeys().get("id"));
        user.setCreatedAt(((Timestamp) keyHolder.getKeys().get("created_at")).toLocalDateTime());
        return user;
    }

    public Optional<User> findByEmail(String email) {
        List<User> users = jdbc.query("SELECT * FROM users WHERE email = ?", rowMapper, email);
        return users.stream().findFirst();
    }

    public Optional<User> findById(Long id) {
        List<User> users = jdbc.query("SELECT * FROM users WHERE id = ?", rowMapper, id);
        return users.stream().findFirst();
    }

    public boolean existsByEmail(String email) {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE email = ?", Integer.class, email);
        return count != null && count > 0;
    }
}
