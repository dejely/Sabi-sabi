CREATE TABLE IF NOT EXISTS board (
    board_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    visibility ENUM('public', 'private') NOT NULL DEFAULT 'public',
    status ENUM('pending', 'opened', 'closed', 'removed') NOT NULL DEFAULT 'opened',
    date_created TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_board_public (visibility, status, date_created),
    INDEX idx_board_user (user_id),
    CONSTRAINT fk_board_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
) ENGINE=InnoDB;
