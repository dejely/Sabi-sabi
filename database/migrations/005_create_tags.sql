CREATE TABLE IF NOT EXISTS tag (
    tag_id INT AUTO_INCREMENT PRIMARY KEY,
    tag_name VARCHAR(100) NOT NULL UNIQUE,
    INDEX idx_tag_name (tag_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS board_tag (
    board_id INT NOT NULL,
    tag_id INT NOT NULL,
    PRIMARY KEY (board_id, tag_id),
    INDEX idx_board_tag_tag (tag_id),
    CONSTRAINT fk_board_tag_board
        FOREIGN KEY (board_id)
        REFERENCES board(board_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_board_tag_tag
        FOREIGN KEY (tag_id)
        REFERENCES tag(tag_id)
        ON DELETE CASCADE
) ENGINE=InnoDB;
