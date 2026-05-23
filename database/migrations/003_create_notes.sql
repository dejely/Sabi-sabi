CREATE TABLE IF NOT EXISTS note (
    note_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    board_id INT NOT NULL,
    note_name VARCHAR(255) NOT NULL,
    note_content TEXT NOT NULL,
    anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    anonymous_nickname VARCHAR(100),
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    visibility ENUM('public', 'private') NOT NULL DEFAULT 'public',
    status ENUM('pending', 'opened', 'closed', 'removed') NOT NULL DEFAULT 'opened',
    INDEX idx_note_public (visibility, status, date_created),
    INDEX idx_note_board (board_id, status, date_created),
    INDEX idx_note_user (user_id),
    CONSTRAINT fk_note_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_note_board
        FOREIGN KEY (board_id)
        REFERENCES board(board_id)
        ON DELETE CASCADE
) ENGINE=InnoDB;
