const API_URL = "https://69b11abdadac80b427c3fff2.mockapi.io/api/v1/todoItem";
const USER_ID = 12;

document.addEventListener("DOMContentLoaded", () => {
  const mainHeader = document.getElementById("mainHeader");
  if (mainHeader) mainHeader.textContent += ` · Студент #${USER_ID}`;

  const form = document.getElementById("todoForm");
  const list = document.getElementById("todoList");
  const template = document.getElementById("task-template");
  const submitBtn = form.querySelector('button[type="submit"]');
  const loadingIndicator = document.getElementById("loadingIndicator");
  const filterAllBtn = document.getElementById("filterAll");
  const filterMineBtn = document.getElementById("filterMine");

  let isEditing = false;
  let currentEditId = null;
  let allTodos = [];
  let showOnlyMine = false;

  function formatDate(timestamp) {
    if (!timestamp) return "Невідомо";
    const date = new Date(Number(timestamp) * 1000);
    return isNaN(date.getTime()) ? String(timestamp) : date.toLocaleDateString("uk-UA");
  }

  function renderList() {
    list.innerHTML = "";
    const filtered = showOnlyMine
      ? allTodos.filter((item) => Number(item.userId) === USER_ID)
      : allTodos;

    if (filtered.length === 0) {
      list.innerHTML = `<div class="task-card"><p class="task-card__desc" style="margin:0;">Завдань для обраного фільтра поки немає.</p></div>`;
      return;
    }

    filtered.forEach((task) => addTaskToDOM(task, true));
  }

  async function fetchTodos() {
    loadingIndicator.style.display = "block";
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      allTodos = await response.json();
      allTodos.reverse();
      renderList();
    } catch (error) {
      console.error(error);
      alert("Не вдалося завантажити завдання з сервера.");
    } finally {
      loadingIndicator.style.display = "none";
    }
  }

  function addTaskToDOM(task, append = false) {
    const fragment = template.content.cloneNode(true);
    const el = fragment.querySelector(".task-card");
    el.dataset.id = task.id;

    if (task.isDone) el.classList.add("task-card--done");
    el.querySelector(".task-card__id").textContent = task.id;
    el.querySelector(".task-card__userid").textContent = task.userId;
    el.querySelector(".task-card__title").textContent = task.title;
    el.querySelector(".task-card__tag").textContent = task.tag || "Загальне";
    el.querySelector(".task-card__desc").textContent = task.description || "";
    el.querySelector(".task-card__deadline").textContent = task.deadline || "Без терміну";
    el.querySelector(".task-card__created").textContent = formatDate(task.createdAt);
    el.querySelector(".task-card__status").textContent = task.isDone ? "Виконано" : "У роботі";

    if (append) list.appendChild(el);
    else list.prepend(el);
  }

  function resetFormState() {
    isEditing = false;
    currentEditId = null;
    form.reset();
    submitBtn.innerHTML = `<svg class="btn__icon"><use href="img/sprite.svg#icon-save"></use></svg><span>Додати задачу</span>`;
    submitBtn.classList.remove("btn--edit-mode");
    submitBtn.classList.add("btn--primary");
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = {
      userId: USER_ID,
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      tag: String(formData.get("tag") || "Навчання"),
      deadline: String(formData.get("deadline") || "")
    };

    if (!payload.title) return;
    submitBtn.disabled = true;

    try {
      if (isEditing && currentEditId) {
        const response = await fetch(`${API_URL}/${currentEditId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error("Помилка оновлення");
        resetFormState();
        await fetchTodos();
      } else {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            createdAt: Math.floor(Date.now() / 1000),
            isDone: false
          })
        });
        if (!response.ok) throw new Error("Помилка створення");
        form.reset();
        await fetchTodos();
      }
    } catch (error) {
      console.error(error);
      alert("Не вдалося зберегти завдання.");
    } finally {
      submitBtn.disabled = false;
    }
  });

  form.addEventListener("reset", () => resetFormState());

  list.addEventListener("click", async (event) => {
    const btn = event.target.closest(".btn");
    if (!btn) return;
    const card = btn.closest(".task-card");
    if (!card) return;
    const id = card.dataset.id;

    if (btn.classList.contains("btn--delete")) {
      if (!confirm("Видалити це завдання?")) return;
      try {
        const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Помилка видалення");
        allTodos = allTodos.filter((t) => String(t.id) !== String(id));
        renderList();
      } catch (error) {
        console.error(error);
        alert("Помилка видалення завдання.");
      }
    } else if (btn.classList.contains("btn--complete")) {
      const target = allTodos.find((t) => String(t.id) === String(id));
      const nextDone = !(target && target.isDone);
      try {
        const res = await fetch(`${API_URL}/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isDone: nextDone })
        });
        if (!res.ok) throw new Error("Помилка оновлення статусу");
        if (target) target.isDone = nextDone;
        renderList();
      } catch (error) {
        console.error(error);
        alert("Помилка зміни статусу.");
      }
    } else if (btn.classList.contains("btn--edit")) {
      const target = allTodos.find((t) => String(t.id) === String(id));
      if (!target) return;
      isEditing = true;
      currentEditId = id;
      form.elements.title.value = target.title || "";
      form.elements.description.value = target.description || "";
      form.elements.tag.value = target.tag || "Навчання";
      form.elements.deadline.value = target.deadline || "";
      submitBtn.innerHTML = `<svg class="btn__icon"><use href="img/sprite.svg#icon-edit"></use></svg><span>Оновити задачу</span>`;
      submitBtn.classList.remove("btn--primary");
      submitBtn.classList.add("btn--edit-mode");
      form.elements.title.focus();
    }
  });

  if (filterAllBtn && filterMineBtn) {
    filterAllBtn.addEventListener("click", () => {
      showOnlyMine = false;
      filterAllBtn.classList.add("is-active");
      filterMineBtn.classList.remove("is-active");
      renderList();
    });
    filterMineBtn.addEventListener("click", () => {
      showOnlyMine = true;
      filterMineBtn.classList.add("is-active");
      filterAllBtn.classList.remove("is-active");
      renderList();
    });
  }

  fetchTodos();
});
