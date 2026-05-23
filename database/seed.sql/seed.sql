START TRANSACTION;

INSERT INTO users (user_id, username, email, password_hash, role)
VALUES
(1, 'admin_user', 'admin@local.dev', '$2b$10$5eFhLrqY7og44PUbNyUJkeODdCVa0Xd9fgNL1In2cSyiKuME.ZUle', 'admin'),
(2, 'dejel', 'deasisdejel08@gmail.com', '$2b$10$9.F0NuPhatGynfde9.h6D.Na/6ubiydHnQrMljTlFGdqkVrwSkG1i', 'user'),
(3, 'rose', 'rkaindoy@up.edu.ph', '$2b$10$nkosbEOgogtMxjNiQVLrOOLPkDlVQxRkUbGqWAliIt5Dbv.P9h4Vi', 'user'),
(4, 'student_two', 'student2@local.dev', '$2b$10$IOCf8tMgr0GzqBYDjKX2oO9LwTumzAGwmfGnm7aV0SCbPt6dJgNuq', 'user');

INSERT INTO board (board_id, user_id, title, content, visibility, status)
VALUES
(1, 1, 'Public Announcements', 'General announcements for everyone.', 'public', 'opened'),
(2, 2, 'Lost and Found', 'Post lost and found items here.', 'public', 'opened'),
(3, 2, 'Private Study Notes', 'My personal collection of study notes.', 'private', 'opened'),
(4, 3, 'CMSC 127 Help Board', 'Ask questions about CMSC 127 here.', 'public', 'opened'),
(5, 1, 'Pending Moderation', 'A board waiting for moderator review.', 'public', 'pending');

INSERT INTO tag (tag_id, tag_name)
VALUES
(1, 'announcement'),
(2, 'lost-and-found'),
(3, 'study'),
(4, 'cmsc127'),
(5, 'help'),
(6, 'privacy'),
(7, 'events');

INSERT INTO board_tag (board_id, tag_id)
VALUES
(1, 1),
(2, 2),
(3, 3),
(4, 3),
(4, 4),
(4, 5),
(5, 6);

INSERT INTO access (board_id, user_id, role)
VALUES
(1, 1, 'owner'),
(2, 2, 'owner'),
(3, 2, 'owner'),
(3, 4, 'viewer'),
(4, 3, 'owner'),
(4, 2, 'editor'),
(5, 1, 'owner');

INSERT INTO note (note_id, board_id, user_id, note_name, note_content, anonymous, anonymous_nickname, visibility, status)
VALUES
(1, 1, 1, 'Welcome to Sabi-Sabi', 'This is the official public board for announcements.', FALSE, NULL, 'public', 'opened'),
(2, 2, 3, 'Lost Umbrella', 'I lost a black umbrella near the library.', TRUE, 'ConcernedStudent', 'public', 'opened'),
(3, 4, 2, 'Need help with SQL JOIN', 'Can someone explain INNER JOIN and LEFT JOIN?', FALSE, NULL, 'public', 'opened'),
(4, 3, 2, 'Private Database Notes', 'Review normalization, ERD, and SQL constraints.', FALSE, NULL, 'private', 'opened'),
(5, 5, 1, 'Review anonymous policy', 'This note is pending so admins can test the queue.', TRUE, 'Anonymous', 'public', 'pending');

INSERT INTO messages 
(message_id, user_id, board_id, note_id, parent_message_id, anonymous, anonymous_nickname, content, status)
VALUES
(1, 3, 1, 1, NULL, FALSE, NULL, 'Thank you for creating this board!', 'opened'),
(2, 4, 2, 2, NULL, TRUE, 'ConcernedStudent', 'I saw an umbrella near the cafeteria earlier.', 'opened'),
(3, 2, 4, 3, NULL, FALSE, NULL, 'INNER JOIN only returns matching rows from both tables.', 'opened'),
(4, 3, 4, 3, 3, FALSE, NULL, 'So LEFT JOIN includes unmatched rows from the left table?', 'opened'),
(5, 2, 4, 3, 4, FALSE, NULL, 'Yes, exactly.', 'opened'),
(6, 1, 5, 5, NULL, FALSE, NULL, 'Moderator note: verify the content before opening.', 'pending');

COMMIT;
