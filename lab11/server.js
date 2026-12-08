const express = require("express");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
const path = require("path");
const { todos } = require("./data");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "TodoItem API — Козак Максим",
      version: "1.0.0",
      description: "REST API без бази даних на Express.js (КН-310, ID #12)"
    },
    servers: [
      {
        url: process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`,
        description: process.env.RENDER_EXTERNAL_URL ? "Render" : "Локальний сервер"
      }
    ],
    components: {
      schemas: {
        TodoItem: {
          type: "object",
          properties: {
            id: { type: "string", example: "1" },
            userId: { type: "integer", example: 12 },
            title: { type: "string", example: "Створити Express.js сервер" },
            description: { type: "string" },
            tag: { type: "string" },
            deadline: { type: "string", example: "2026-12-20" },
            createdAt: { type: "integer", example: 1796210000 },
            isDone: { type: "boolean", example: false }
          }
        },
        TodoItemInput: {
          type: "object",
          required: ["userId", "title"],
          properties: {
            userId: { type: "integer", example: 12 },
            title: { type: "string", example: "Нове завдання" },
            description: { type: "string", example: "Опис завдання" },
            tag: { type: "string", example: "Навчання" },
            deadline: { type: "string", example: "2026-12-20" },
            isDone: { type: "boolean", example: false }
          }
        }
      }
    }
  },
  apis: [path.join(__dirname, "server.js")],
  failOnErrors: true
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.get("/", (req, res) => {
  res.send('Todo API (Козак Максим, КН-310) працює. Документація: <a href="/api-docs">/api-docs</a>');
});

/**
 * @openapi
 * /api/v1/todoItem:
 *   get:
 *     tags: [TodoItem]
 *     summary: Отримати всі завдання
 *     responses:
 *       '200':
 *         description: Список завдань успішно отримано
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/TodoItem'
 */
app.get("/api/v1/todoItem", (req, res) => {
  res.status(200).json(todos);
});

/**
 * @openapi
 * /api/v1/todoItem/{id}:
 *   get:
 *     tags: [TodoItem]
 *     summary: Отримати завдання за ідентифікатором
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Ідентифікатор завдання
 *     responses:
 *       '200':
 *         description: Завдання знайдено
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TodoItem'
 *       '404':
 *         description: Завдання не знайдено
 */
app.get("/api/v1/todoItem/:id", (req, res) => {
  const todo = todos.find((item) => item.id === req.params.id);
  if (!todo) {
    return res.status(404).json({ message: "Завдання не знайдено" });
  }
  res.status(200).json(todo);
});

let nextId = Math.max(0, ...todos.map((item) => Number(item.id) || 0)) + 1;

function validatePayload(body) {
  if (!body || typeof body !== "object") return false;
  const { userId, title } = body;
  const validUser =
    userId !== undefined &&
    userId !== null &&
    userId !== "" &&
    Number.isInteger(Number(userId));
  const validTitle = typeof title === "string" && title.trim().length > 0;
  return validUser && validTitle;
}

/**
 * @openapi
 * /api/v1/todoItem:
 *   post:
 *     tags: [TodoItem]
 *     summary: Створити нове завдання
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TodoItemInput'
 *     responses:
 *       '201':
 *         description: Завдання створено
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TodoItem'
 *       '400':
 *         description: Некоректні або відсутні обов’язкові поля
 */
app.post("/api/v1/todoItem", (req, res) => {
  if (!validatePayload(req.body)) {
    return res.status(400).json({ message: "Поля userId та title є обов'язковими" });
  }

  const { userId, title, description, tag, deadline, isDone } = req.body;
  const created = {
    id: String(nextId++),
    userId: Number(userId),
    title: title.trim(),
    description: typeof description === "string" ? description : "",
    tag: typeof tag === "string" ? tag : "",
    deadline: typeof deadline === "string" ? deadline : "",
    createdAt: Math.floor(Date.now() / 1000),
    isDone: typeof isDone === "boolean" ? isDone : false
  };

  todos.push(created);
  res.status(201).json(created);
});

/**
 * @openapi
 * /api/v1/todoItem/{id}:
 *   put:
 *     tags: [TodoItem]
 *     summary: Повністю оновити завдання
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Ідентифікатор завдання
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TodoItemInput'
 *     responses:
 *       '200':
 *         description: Завдання оновлено
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TodoItem'
 *       '400':
 *         description: Некоректні вхідні дані
 *       '404':
 *         description: Завдання не знайдено
 */
app.put("/api/v1/todoItem/:id", (req, res) => {
  const index = todos.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Завдання не знайдено" });
  }
  if (!validatePayload(req.body)) {
    return res.status(400).json({ message: "Поля userId та title є обов'язковими" });
  }

  const { userId, title, description, tag, deadline, isDone } = req.body;
  const updated = {
    id: todos[index].id,
    userId: Number(userId),
    title: title.trim(),
    description: typeof description === "string" ? description : "",
    tag: typeof tag === "string" ? tag : "",
    deadline: typeof deadline === "string" ? deadline : "",
    createdAt: todos[index].createdAt,
    isDone: typeof isDone === "boolean" ? isDone : false
  };

  todos[index] = updated;
  res.status(200).json(updated);
});

/**
 * @openapi
 * /api/v1/todoItem/{id}:
 *   delete:
 *     tags: [TodoItem]
 *     summary: Видалити завдання
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Ідентифікатор завдання
 *     responses:
 *       '204':
 *         description: Завдання успішно видалено
 *       '404':
 *         description: Завдання не знайдено
 */
app.delete("/api/v1/todoItem/:id", (req, res) => {
  const index = todos.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Завдання не знайдено" });
  }
  todos.splice(index, 1);
  res.status(204).send();
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Некоректний JSON у тілі запиту" });
  }
  next(err);
});

app.use((req, res) => {
  res.status(404).json({ message: "Маршрут не знайдено" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Сервер запущено за адресою: http://localhost:${PORT}`);
});
