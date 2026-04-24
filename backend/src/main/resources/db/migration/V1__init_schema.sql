-- Users table
CREATE TABLE users (
    id          BIGSERIAL PRIMARY KEY,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    full_name   VARCHAR(255) NOT NULL,
    role        VARCHAR(20)  NOT NULL DEFAULT 'STUDENT',
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);

-- Quizzes table
CREATE TABLE quizzes (
    id                  BIGSERIAL PRIMARY KEY,
    title               VARCHAR(255) NOT NULL,
    description         TEXT,
    instructor_id       BIGINT       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    time_limit_minutes  INT,
    published           BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_quizzes_instructor ON quizzes(instructor_id);

-- Questions table
CREATE TABLE questions (
    id              BIGSERIAL PRIMARY KEY,
    quiz_id         BIGINT       NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    text            TEXT         NOT NULL,
    option_a        VARCHAR(500) NOT NULL,
    option_b        VARCHAR(500) NOT NULL,
    option_c        VARCHAR(500) NOT NULL,
    option_d        VARCHAR(500) NOT NULL,
    correct_option  VARCHAR(1)   NOT NULL,
    points          INT          NOT NULL DEFAULT 1,
    sort_order      INT          NOT NULL DEFAULT 0
);

CREATE INDEX idx_questions_quiz ON questions(quiz_id);

-- Quiz attempts table
CREATE TABLE quiz_attempts (
    id            BIGSERIAL PRIMARY KEY,
    quiz_id       BIGINT    NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    student_id    BIGINT    NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    score         INT,
    total_points  INT,
    started_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    submitted_at  TIMESTAMP
);

CREATE INDEX idx_attempts_student ON quiz_attempts(student_id);
CREATE INDEX idx_attempts_quiz ON quiz_attempts(quiz_id);

-- Attempt answers table
CREATE TABLE attempt_answers (
    id              BIGSERIAL PRIMARY KEY,
    attempt_id      BIGINT     NOT NULL REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    question_id     BIGINT     NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    selected_option VARCHAR(1),
    is_correct      BOOLEAN    NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_answers_attempt ON attempt_answers(attempt_id);
