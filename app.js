(() => {
  const STORAGE_KEY = "kanban.tasks.v1";
  let tasks = load();

  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  const form = $("#new-task-form");
  const board = $(".board");
  const dropzones = $$(".column-dropzone");

  const dlg = $("#editDialog");
  const editTitle = $("#edit-title");
  const editDesc = $("#edit-desc");
  const editColor = $("#edit-color");
  const editColumn = $("#edit-column");
  let editingId = null;

  renderAll();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = $("#title").value.trim();
    const desc = $("#desc").value.trim();
    const color = $("#color").value || "#ffffff";
    const column = $("#column").value || "todo";
    if (!title) return;

    const t = { id: crypto.randomUUID(), title, desc, color, column, tags: [] };
    tasks.push(t);
    persist();
    appendCard(t);
    form.reset();
    $("#color").value = "#ffffff";
  });

  dropzones.forEach(z => {
    z.addEventListener("dragover", (e) => {
      e.preventDefault();
      const afterElement = getDragAfterElement(z, e.clientY);
      const draggingCard = document.querySelector(".dragging");
      if (afterElement == null) {
        z.appendChild(draggingCard);
      } else {
        z.insertBefore(draggingCard, afterElement);
      }
      z.classList.add("over");
    });
    z.addEventListener("dragleave", () => z.classList.remove("over"));
    z.addEventListener("drop", (e) => {
      e.preventDefault();
      z.classList.remove("over");
      const cardsInZone = Array.from(z.querySelectorAll(".card"));
      const col = z.dataset.col;
      cardsInZone.forEach((card, idx) => {
        const task = tasks.find(t => t.id === card.dataset.id);
        if (task) {
          task.column = col;
        }
      });
      persist();
      renderAll();
    });
  });

  board.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (btn?.classList.contains("delete")) {
      const card = e.target.closest(".card");
      const id = card?.dataset.id;
      if (!id) return;
      const ok = confirm("¿Borrar esta tarea?");
      if (!ok) return;
      tasks = tasks.filter(t => t.id !== id);
      persist();
      card.remove();
      return;
    }
    if (btn?.classList.contains("edit")) {
      const card = e.target.closest(".card");
      const id = card?.dataset.id;
      if (!id) return;
      openEditor(id);
      return;
    }
    if (!btn) {
      const card = e.target.closest(".card");
      if (card) card.classList.toggle("expanded");
    }
  });

  $("#btnSave").addEventListener("click", (e) => {
    e.preventDefault();
    if (!editingId) return;
    const idx = tasks.findIndex(t => t.id === editingId);
    if (idx === -1) return;
    tasks[idx].title = editTitle.value.trim() || tasks[idx].title;
    tasks[idx].desc = editDesc.value;
    tasks[idx].color = editColor.value || "#ffffff";
    tasks[idx].column = editColumn.value;
    persist();
    dlg.close();
    renderAll();
  });
  $("#btnCancel").addEventListener("click", () => dlg.close());

  function openEditor(id) {
    const t = tasks.find(x => x.id === id);
    if (!t) return;
    editingId = id;
    editTitle.value = t.title;
    editDesc.value = t.desc || "";
    editColor.value = t.color || "#ffffff";
    editColumn.value = t.column || "todo";
    dlg.showModal();
  }

  function cardEl(task) {
    const tpl = $("#card-template");
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.dataset.id = task.id;
    node.style.background = task.color || "#111827";

    node.addEventListener("dragstart", (e) => {
      node.classList.add("dragging");
      e.dataTransfer.setData("text/plain", task.id);
      e.dataTransfer.effectAllowed = "move";
    });
    node.addEventListener("dragend", () => node.classList.remove("dragging"));

    $(".card-title", node).textContent = task.title;
    $(".card-desc", node).textContent = task.desc || "";
    const tags = $(".tags", node);
    (task.tags || []).forEach(tag => {
      const span = document.createElement("span");
      span.className = "tag";
      span.textContent = tag;
      tags.appendChild(span);
    });
    return node;
  }

  function renderAll() {
    dropzones.forEach(z => z.innerHTML = "");
    ["todo","doing","done"].forEach(col => {
      tasks.filter(t => t.column === col).forEach(t => {
        appendCard(t);
      });
    });
  }

  function appendCard(task) {
    const zone = $(`.column-dropzone[data-col="${task.column}"]`);
    if (!zone) return;
    zone.appendChild(cardEl(task));
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr;
    } catch {
      return [];
    }
  }

  function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll(".card:not(.dragging)")];
    return draggableElements.reduce((closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
  }
})();
