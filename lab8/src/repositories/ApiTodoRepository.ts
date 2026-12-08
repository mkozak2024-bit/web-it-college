import { Todo } from "../models/Todo";
import { TodoRepository } from "./TodoRepository";

const API_URL = "https://69b11abdadac80b427c3fff2.mockapi.io/api/v1/todoItem";

export class ApiTodoRepository implements TodoRepository {
  async getAll(): Promise<Todo[]> {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  async add(todo: Todo): Promise<Todo> {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(todo),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  async update(id: string, data: Partial<Todo>): Promise<Todo> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  }

  async remove(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  }
}
