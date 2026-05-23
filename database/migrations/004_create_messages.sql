CREATE TABLE IF NOT EXISTS messages (
    message_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    board_id INT NULL,
    note_id INT NULL,
    parent_message_id INT NULL,
    anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    anonymous_nickname VARCHAR(100),
    content TEXT NOT NULL,
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    status ENUM('pending', 'opened', 'closed', 'removed') NOT NULL DEFAULT 'opened',
    INDEX idx_message_board (board_id, status, date_created),
    INDEX idx_message_note (note_id, status, date_created),
    INDEX idx_message_parent (parent_message_id),
    INDEX idx_message_user (user_id),
    CONSTRAINT fk_message_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_message_board
        FOREIGN KEY (board_id)
        REFERENCES board(board_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_message_note
        FOREIGN KEY (note_id)
        REFERENCES note(note_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_message_parent
        FOREIGN KEY (parent_message_id)
        REFERENCES messages(message_id)
        ON DELETE SET NULL,
    CHECK (board_id IS NOT NULL OR note_id IS NOT NULL)
) ENGINE=InnoDB;
