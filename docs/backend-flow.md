# Backend Flow Explanation

This document explains how the frontend connects to the Express backend in this project.
It uses the messages feature as the main example because it shows the full flow:
frontend page -> frontend service -> Express route -> controller -> service -> MySQL.

## Big Picture

The frontend and backend are separate parts of the app.

The frontend does not directly import backend files. Instead, it sends HTTP requests to the backend API.

```txt
Frontend page
  -> frontend service
  -> fetch() HTTP request
  -> Express app
  -> route file
  -> controller file
  -> service file
  -> MySQL database
  -> JSON response back to frontend
```

In this project, most features follow this structure:

```txt
backend/src/modules/<feature>/
├── <feature>.routes.js
├── <feature>.controller.js
└── <feature>.service.js
```

For messages:

```txt
backend/src/modules/messages/
├── message.routes.js
├── message.controller.js
└── message.service.js
```

## Frontend Side

The frontend calls backend APIs through service files.

For example, `HomePage.js` loads messages like this:

```js
const messages = selectedNoteId
  ? await messageService.getMessages({ noteId: selectedNoteId })
  : [];
```

That calls `frontend/src/services/messageService.js`:

```js
export const messageService = {
  getMessages: (params) => apiRequest(`/messages${buildQuery(params)}`),
  createMessage: (data) => apiRequest("/messages", {
    method: "POST",
    body: JSON.stringify(data),
  }),
  updateMessage: (id, data) => apiRequest(`/messages/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  }),
  deleteMessage: (id) => apiRequest(`/messages/${id}`, {
    method: "DELETE",
  }),
};
```

If `selectedNoteId` is `5`, this frontend call:

```js
messageService.getMessages({ noteId: 5 });
```

becomes this HTTP request:

```txt
GET http://localhost:3001/api/messages?noteId=5
```

The actual `fetch()` logic is inside `frontend/src/services/api.js`.

That file handles:

- the backend base URL
- JSON headers
- JWT auth token headers
- parsing JSON responses
- throwing frontend errors when the backend returns an error

The base URL is:

```js
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001/api";
```

So when the frontend calls:

```js
apiRequest("/messages");
```

it sends a request to:

```txt
http://localhost:3001/api/messages
```

## Express App Entry

The backend Express app is configured in `backend/src/app.js`.

Important lines:

```js
app.use(cors(...));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(optionalAuth);
app.use("/api", apiRoutes);
```

These mean:

- `cors(...)` allows the frontend dev server to call the backend.
- `express.json()` lets Express read JSON request bodies.
- `express.urlencoded(...)` lets Express read form-style request bodies.
- `optionalAuth` checks if the request has a valid logged-in user token.
- `app.use("/api", apiRoutes)` mounts all backend API routes under `/api`.

Because of this line:

```js
app.use("/api", apiRoutes);
```

all backend API routes start with:

```txt
/api
```

## Main Route Collector

The file `backend/src/routes/index.js` collects all feature route files.

Example:

```js
router.use("/auth", authRoutes);
router.use("/boards", boardRoutes);
router.use(accessRoutes);
router.use(noteRoutes);
router.use(messageRoutes);
router.use(tagRoutes);
router.use(searchRoutes);
router.use(moderationRoutes);
router.use(userRoutes);
```

This file is like the backend's table of contents.

Some route modules are mounted with a prefix:

```js
router.use("/boards", boardRoutes);
```

So a route inside `board.routes.js` like:

```txt
GET /public
```

becomes:

```txt
GET /api/boards/public
```

Messages are mounted without an extra prefix:

```js
router.use(messageRoutes);
```

That means `message.routes.js` already includes the full route path:

```js
router.get("/messages", ...);
router.post("/messages", ...);
router.patch("/messages/:id", ...);
router.delete("/messages/:id", ...);
```

So the final backend URLs are:

```txt
GET    /api/messages
POST   /api/messages
PATCH  /api/messages/:id
DELETE /api/messages/:id
```

## What Each Module File Does

Each backend module usually has three main files.

### Routes File

The routes file defines the URLs and middleware.

For messages, this is:

```txt
backend/src/modules/messages/message.routes.js
```

Example:

```js
router.post(
  "/messages",
  requireAuth,
  validateRequest({
    body: {
      note_id: { type: "number" },
      content: { required: true, type: "string", minLength: 1 },
      anonymous: { type: "boolean" },
    },
  }),
  asyncHandler(messageController.createMessage)
);
```

This means:

- the route is `POST /api/messages`
- the user must be logged in because of `requireAuth`
- the request body must pass validation
- if valid, call `messageController.createMessage`

### Controller File

The controller handles `req` and `res`.

For messages, this is:

```txt
backend/src/modules/messages/message.controller.js
```

Example:

```js
async function createMessage(req, res) {
  const message = await messageService.createMessage(req.body, req.user);
  res.status(201).json({ data: message });
}
```

The controller's job is simple:

- read request data from `req.body`, `req.params`, `req.query`, or `req.user`
- call the service
- send a JSON response

Controllers should not contain heavy SQL logic.

### Service File

The service contains business logic and database queries.

For messages, this is:

```txt
backend/src/modules/messages/message.service.js
```

Example:

```js
async function createMessage(data, user) {
  const noteId = data.note_id || null;
  const boardId = data.board_id || (noteId ? await getNoteBoardId(noteId) : null);

  if (!boardId) {
    throw createError(400, "Message must target a board or note");
  }

  await accessService.requireBoardView(boardId, user);

  const [result] = await db.execute(
    `
      INSERT INTO messages (
        user_id,
        board_id,
        note_id,
        parent_message_id,
        anonymous,
        anonymous_nickname,
        content,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      user.user_id,
      boardId,
      noteId,
      data.parent_message_id || null,
      toBoolean(data.anonymous),
      data.anonymous_nickname || null,
      data.content.trim(),
      data.status || "opened",
    ]
  );

  const messages = await getMessages(noteId ? { noteId } : { boardId }, user);
  return messages.find((message) => message.message_id === result.insertId);
}
```

The service does the real work:

- checks business rules
- checks permissions
- reads or writes to MySQL
- formats database rows into frontend-friendly objects

## Example Flow: Loading Messages

Suppose the frontend wants to load messages for note `5`.

### 1. Frontend Page Calls Service

`HomePage.js` calls:

```js
messageService.getMessages({ noteId: 5 });
```

### 2. Frontend Service Builds Request

`messageService.js` calls:

```js
apiRequest("/messages?noteId=5");
```

### 3. API Helper Sends HTTP Request

`api.js` sends:

```txt
GET http://localhost:3001/api/messages?noteId=5
```

### 4. Express Receives Request

`app.js` receives it and passes it to:

```js
app.use("/api", apiRoutes);
```

### 5. Main Router Finds Message Route

`backend/src/routes/index.js` uses:

```js
router.use(messageRoutes);
```

### 6. Message Route Matches

`message.routes.js` matches:

```js
router.get("/messages", ...);
```

### 7. Request Is Validated

The route validates that `noteId` is a number:

```js
query: {
  boardId: { type: "number" },
  noteId: { type: "number" },
}
```

### 8. Controller Calls Service

`message.controller.js` calls:

```js
messageService.getMessages(
  {
    boardId: req.query.boardId,
    noteId: req.query.noteId,
  },
  req.user
);
```

### 9. Service Queries MySQL

`message.service.js` checks access, then runs a SQL query:

```js
const [rows] = await db.execute(
  `
    SELECT ...
    FROM messages m
    JOIN users u ON u.user_id = m.user_id
    WHERE m.status != 'removed'
      AND m.note_id = ?
    ORDER BY COALESCE(m.parent_message_id, m.message_id), m.date_created
  `,
  [noteId]
);
```

### 10. Backend Returns JSON

The controller sends:

```js
res.json({ data: messages });
```

The frontend receives something like:

```json
{
  "data": [
    {
      "message_id": 1,
      "username": "student1",
      "note_id": 5,
      "content": "This is a reply",
      "status": "opened"
    }
  ]
}
```

Then `api.js` returns only `payload.data`, so the page gets the array directly.

## Example Flow: Creating a Message

When a user submits the reply form in `HomePage.js`, this code runs:

```js
page.querySelector("[data-message-form]")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = getFormData(event.currentTarget);
  data.note_id = selectedNoteId;
  data.anonymous = Boolean(event.currentTarget.elements.anonymous.checked);
  await messageService.createMessage(data);
  context.rerender();
});
```

The frontend sends:

```txt
POST /api/messages
```

with a body like:

```json
{
  "note_id": 5,
  "content": "This is my reply",
  "anonymous": false
}
```

The route in `message.routes.js` requires:

```js
requireAuth
```

So guests cannot create messages.

Then the backend:

1. validates the body
2. calls `messageController.createMessage`
3. calls `messageService.createMessage`
4. checks board/note access
5. inserts the message into MySQL
6. returns the new message as JSON

After that, the frontend calls:

```js
context.rerender();
```

That reloads the page data and shows the new message.

## Middleware

Middleware are functions that run before the controller.

In this project, important middleware includes:

### `optionalAuth`

Located in:

```txt
backend/src/middleware/authMiddleware.js
```

This checks if the request has a JWT token:

```txt
Authorization: Bearer <token>
```

If the token is valid, it sets:

```js
req.user = userFromDatabase;
```

This allows controllers and services to know who is making the request.

### `requireAuth`

Also in `authMiddleware.js`.

This blocks requests from guests.

If `req.user` exists, the request continues.
If not, the backend returns:

```txt
401 Authentication required
```

### `validateRequest`

Located in:

```txt
backend/src/middleware/validateRequest.js
```

This checks request data before it reaches the controller.

For example, this rule:

```js
content: { required: true, type: "string", minLength: 1 }
```

means:

- `content` must exist
- it must be a string
- it cannot be empty

### `asyncHandler`

Located in:

```txt
backend/src/utils/http.js
```

This wraps async controllers so thrown errors go to the error handler.

Without this, every controller would need repeated `try/catch` code.

### `errorHandler`

Located in:

```txt
backend/src/middleware/errorHandler.js
```

This sends errors as JSON:

```json
{
  "message": "Authentication required"
}
```

So the frontend can show a useful error message.

## Database Connection

The database connection is in:

```txt
backend/src/config/db.js
```

It creates a MySQL connection pool:

```js
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || process.env.DB_DATABASE || "sabi_sabi",
});
```

Services import this pool:

```js
const db = require("../../config/db");
```

Then they run queries:

```js
const [rows] = await db.execute("SELECT * FROM messages WHERE note_id = ?", [noteId]);
```

The `?` placeholders are important because they help prevent SQL injection.

Do this:

```js
db.execute("SELECT * FROM messages WHERE note_id = ?", [noteId]);
```

Avoid this:

```js
db.execute(`SELECT * FROM messages WHERE note_id = ${noteId}`);
```

The first one is safer.

## Auth Flow

The auth flow is:

```txt
Login form
  -> authService.login()
  -> POST /api/auth/login
  -> backend checks email/password
  -> backend returns user + JWT token
  -> frontend stores token in localStorage
```

After login, `api.js` adds the token to requests:

```js
headers.set("Authorization", `Bearer ${token}`);
```

Then the backend reads it in `optionalAuth`.

If the token is valid, the backend knows the logged-in user:

```js
req.user
```

That is why `createMessage(req.body, req.user)` works.

## Why Split Routes, Controllers, and Services?

The split makes the code easier to understand and maintain.

### Routes

Routes answer:

> What URL exists, and what middleware should run?

Example:

```js
router.post("/messages", requireAuth, validateRequest(...), asyncHandler(...));
```

### Controllers

Controllers answer:

> How do we receive the request and send the response?

Example:

```js
const message = await messageService.createMessage(req.body, req.user);
res.status(201).json({ data: message });
```

### Services

Services answer:

> What is the actual business logic and database work?

Example:

```js
await accessService.requireBoardView(boardId, user);
await db.execute("INSERT INTO messages ...");
```

This separation prevents one giant file from doing everything.

## Mental Model

You can think of the backend like a school office process:

```txt
Route       = front desk that receives the request
Middleware  = guard/checker before entering
Controller  = clerk that understands what the request needs
Service     = worker that does the real task
Database    = filing cabinet where records are stored
```

For example:

```txt
POST /api/messages
  -> route checks "is this the correct endpoint?"
  -> requireAuth checks "is this user logged in?"
  -> validateRequest checks "is the submitted data valid?"
  -> controller says "create a message and return it"
  -> service checks permissions and inserts into MySQL
  -> controller sends JSON back to frontend
```

## Short Summary

The frontend calls backend APIs using service files like `messageService.js`.

The backend receives those requests through Express.

Express sends the request through middleware, then to the correct route.

The route calls a controller.

The controller calls a service.

The service talks to MySQL and applies business rules.

The backend sends JSON back to the frontend.

The frontend uses that JSON to update what the user sees.
