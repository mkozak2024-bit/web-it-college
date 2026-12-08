import "./scss/style.scss";
import { Todo } from "./models/Todo";
import { TodoRepository } from "./repositories/TodoRepository";
import { ApiTodoRepository } from "./repositories/ApiTodoRepository";

const USER_ID = 12;

document.addEventListener("DOMContentLoaded", () => {
  const repository: TodoRepository = new ApiTodoRepository();
  const mainHeader = document.getElementById("mainHeader");
  if (mainHeader) mainHeader.textContent += ` · Студент #${USER_ID}`;

  const form = document.getElementById("todoForm") as HTMLFormElement;
  const list = document.getElementById("todoList") as HTMLElement;
  const template = document.getElementById("task-template") as HTMLTemplateElement;
  const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement;
  const loadingIndicator = document.getElementById("loadingIndicator") as HTMLElement;
  const filterAllBtn = document.getElementById("filterAll");
  const filterMineBtn = document.getElementById("filterMine");

  let isEditing = false;
  let currentEditId: string | null = null;
  let allTodos: Todo[] = [];
  let showOnlyMine = false;

  function formatDate(timestamp: number | string | undefined): string {
    if (!timestamp) return "Невідомо";
    const date = new Date(Number(timestamp) * 1000);
    return isNaN(date.getTime()) ? String(timestamp) : date.toLocaleDateString("uk-UA");
  }

  function renderTodos(): void {
    list.innerHTML = "";
    const items = showOnlyMine
      ? allTodos.filter((item) => Number(item.userId) === USER_ID)
      : allTodos;

    if (items.length === 0) {
      list.innerHTML = `<div class="task-card"><p class="task-card__desc" style="margin:0;">Завдань для обраного фільтра поки немає.</p></div>`;
      return;
    }

    items.forEach((task) => appendTaskCard(task));
  }

  async function fetchTodos(): Promise<void> {
    loadingIndicator.style.display = "block";
    try {
      const data = await repository.getAll();
      allTodos = data.reverse();
      renderTodos();
    } catch (error) {
      console.error(error);
      alert("Не вдалося завантажити завдання.");
    } finally {
      loadingIndicator.style.display = "none";
    }
  }

  function appendTaskCard(task: Todo): void {
    const fragment = template.content.cloneNode(true) as DocumentFragment;
    const el = fragment.querySelector(".task-card") as HTMLElement;
    el.dataset.id = String(task.id ?? "");

    if (task.isDone) el.classList.add("task-card--done");
    (el.querySelector(".task-card__id") as HTMLElement).textContent = String(task.id ?? "—");
    (el.querySelector(".task-card__userid") as HTMLElement).textContent = String(task.userId);
    (el.querySelector(".task-card__title") as HTMLElement).textContent = task.title;
    (el.querySelector(".task-card__tag") as HTMLElement).textContent = task.tag || "Загальне";
    (el.querySelector(".task-card__desc") as HTMLElement).textContent = task.description || "";
    (el.querySelector(".task-card__deadline") as HTMLElement).textContent = task.deadline || "Без терміну";
    (el.querySelector(".task-card__created") as HTMLElement).textContent = formatDate(task.createdAt);
    (el.querySelector(".task-card__status") as HTMLElement).textContent = task.isDone ? "Виконано" : "У роботі";

    list.appendChild(el);
  }

  function resetFormState(): void {
    isEditing = false;
    currentEditId = null;
    form.reset();
    submitBtn.innerHTML = `<svg class="btn__icon"><use href="img/sprite.svg#icon-save"></use></svg><span>Додати задачу</span>`;
    submitBtn.classList.remove("btn--edit-mode");
    submitBtn.classList.add("btn--primary");
  }

  form.addEventListener("submit", async (event: Event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const title = String(formData.get("title") ?? "").trim();
    if (!title) return;

    const payload: Todo = {
      userId: USER_ID,
      title,
      description: String(formData.get("description") ?? "").trim(),
      tag: String(formData.get("tag") ?? "Навчання"),
      deadline: String(formData.get("deadline") ?? ""),
      isDone: false,
    };

    submitBtn.disabled = true;
    try {
      if (isEditing && currentEditId) {
        const existing = allTodos.find((t) => String(t.id) === currentEditId);
        await repository.update(currentEditId, {
          ...payload,
          isDone: existing?.isDone ?? false,
        });
        resetFormState();
      } else {
        await repository.add({
          ...payload,
          createdAt: Math.floor(Date.now() / 1000),
        });
        form.reset();
      }
      await fetchTodos();
    } catch (error) {
      console.error(error);
      alert("Помилка збереження завдання.");
    } finally {
      submitBtn.disabled = false;
    }
  });

  form.addEventListener("reset", () => resetFormState());

  list.addEventListener("click", async (event: Event) => {
    const target = event.target as HTMLElement;
    const btn = target.closest(".btn") as HTMLButtonElement | null;
    if (!btn) return;
    const card = btn.closest(".task-card") as HTMLElement | null;
    const id = card?.dataset.id;
    if (!id) return;

    if (btn.classList.contains("btn--delete")) {
      if (!confirm("Видалити це завдання?")) return;
      try {
        await repository.remove(id);
        allTodos = allTodos.filter((t) => String(t.id) !== id);
        renderTodos();
      } catch (error) {
        console.error(error);
        alert("Помилка видалення.");
      }
    } else if (btn.classList.contains("btn--complete")) {
      const item = allTodos.find((t) => String(t.id) === id);
      const nextDone = !(item?.isDone);
      try {
        await repository.update(id, { isDone: nextDone });
        if (item) item.isDone = nextDone;
        renderTodos();
      } catch (error) {
        console.error(error);
        alert("Помилка оновлення статусу.");
      }
    } else if (btn.classList.contains("btn--edit")) {
      const item = allTodos.find((t) => String(t.id) === id);
      if (!item) return;
      isEditing = true;
      currentEditId = id;
      (form.elements.namedItem("title") as HTMLInputElement).value = item.title;
      (form.elements.namedItem("description") as HTMLTextAreaElement).value = item.description;
      (form.elements.namedItem("tag") as HTMLSelectElement).value = item.tag || "Навчання";
      (form.elements.namedItem("deadline") as HTMLInputElement).value = item.deadline || "";
      submitBtn.innerHTML = `<svg class="btn__icon"><use href="img/sprite.svg#icon-edit"></use></svg><span>Оновити задачу</span>`;
      submitBtn.classList.remove("btn--primary");
      submitBtn.classList.add("btn--edit-mode");
    }
  });

  if (filterAllBtn && filterMineBtn) {
    filterAllBtn.addEventListener("click", () => {
      showOnlyMine = false;
      filterAllBtn.classList.add("is-active");
      filterMineBtn.classList.remove("is-active");
      renderTodos();
    });
    filterMineBtn.addEventListener("click", () => {
      showOnlyMine = true;
      filterMineBtn.classList.add("is-active");
      filterAllBtn.classList.remove("is-active");
      renderTodos();
    });
  }

  fetchTodos();
});
