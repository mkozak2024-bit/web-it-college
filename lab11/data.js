const todos = [
  {
    id: "1",
    userId: 12,
    title: "Створити Express.js сервер",
    description: "Налаштувати express.json() та базову маршрутизацію ресурсу TodoItem",
    tag: "Навчання",
    deadline: "2026-12-12",
    createdAt: 1796210000,
    isDone: false
  },
  {
    id: "2",
    userId: 12,
    title: "Задокументувати API через Swagger UI",
    description: "Додати JSDoc-аннотації @openapi для GET, POST, PUT та DELETE",
    tag: "Практика",
    deadline: "2026-12-18",
    createdAt: 1796210500,
    isDone: false
  }
];

module.exports = { todos };
