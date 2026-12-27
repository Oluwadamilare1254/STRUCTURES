const list = document.getElementById("taskDetailContainer");
const STORAGE_KEY = "task-details";
const emptyMsg = document.getElementById("empty");
const countEl = document.getElementById("count");
let activeFilter = "all";

const TYPE_LABEL = {
  "one-time": "One-time",
  'everyday': "Everyday",
  "specific-days": "Specific days",
};

function safeParse(key, fallback = []) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(fallback) && !Array.isArray(value)) return fallback;
    return value ?? fallback;
  } catch {
    return fallback;
  }
}


// 24h "18:30" -> "6:30 PM"
function formatTime(t) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function formatDate(d) {
  return new Date(`${d}T00:00`).toLocaleDateString(undefined, {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
}


// small helper: textContent only, so user text can never inject HTML
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function slotLabel(task, slot) {
  if (task.type === "one-time") return [formatDate(task.date), formatTime(slot.time)];
  if (task.type === "everyday") return ["Every day", formatTime(slot.time)];
  return [slot.day.slice(0, 3), formatTime(slot.time)];
}
const TODAY = new Date().toLocaleDateString("en-US", { weekday: "long" }); // "Monday"

function column(cls, label) {
  const box = el("div", cls);
  box.append(el("span", "meta-label", label));
  return box;
}

function buildCard(task) {
  const card = el("article", "task-card");
  card.dataset.type = task.type;

  // top: name, description, type tag
  const top = el("div", "top-details");
  const nameDesc = el("hgroup", "name-desc");
  nameDesc.append(el("h2", "", task.name), el("p", "", task.desc));
  top.append(nameDesc, el("div", "tag", TYPE_LABEL[task.type] || task.type));

  // time column
  const times = [...new Set(task.slots.map((s) => s.time))];
  const sameTime = times.length === 1;
  const timeCol = column("time", "Time");
  const timeVal = el("div", "meta-value chip-row");
  if (sameTime) timeVal.append(el("time", "chip", formatTime(times[0])));
  else timeVal.append(el("span", "meta-value muted-value", "Varies by day"));
  timeCol.append(timeVal);

  const vital = el("div", "vital-details");
  vital.append(timeCol);

  // day column (everyday + specific-days)
  if (task.type === "everyday") {
    const dayCol = column("day", "Repeats");
    const row = el("div", "meta-value chip-row");
    row.append(el("span", "chip chip--today", "Every day"));
    dayCol.append(row);
    vital.append(dayCol);
  } else if (task.type === "specific-days") {
    const dayCol = column("day", "Days");
    const row = el("div", "meta-value chip-row");
    task.slots.forEach((slot) => {
      const text = sameTime
        ? slot.day.slice(0, 3)
        : `${slot.day.slice(0, 3)} · ${formatTime(slot.time)}`;
      const chip = el("span", "chip", text);
      if (slot.day === TODAY) chip.classList.add("chip--today");
      row.append(chip);
    });
    dayCol.append(row);
    vital.append(dayCol);
  }

  // date column (one-time only)
  if (task.type === "one-time") {
    const dateCol = column("date", "Date");
    dateCol.append(el("span", "meta-value", formatDate(task.date)));
    vital.append(dateCol);
  }

  // actions (handlers come later with the reminder logic)
  const actions = el("div", "action-btn");
  const edit = el("button", "btn btn--edit", "Edit");
  const del = el("button", "btn btn--delete", "Delete");
  // del.addEventListener('click', deleteTask(del.dataset.id));
  edit.type = del.type = "button";
  edit.dataset.id = del.dataset.id = task.id;
  actions.append(edit, del);

  const bottom = el("div", "bottom-details");
  bottom.append(vital, actions);

  card.append(top, el("div", "divider"), bottom);
  return card;
}

function render() {
  const all = safeParse(STORAGE_KEY).filter((t) => Array.isArray(t.slots)); // skips old-shape tasks
  const shown = activeFilter === "all" ? all : all.filter((t) => t.type === activeFilter);

  list.replaceChildren(...shown.map(buildCard));
  emptyMsg.hidden = shown.length > 0;
  countEl.textContent = `${shown.length} task${shown.length === 1 ? "" : "s"}`;
}
// function to delete task 
function deleteTask(id) {
  if (!confirm("Delete this task?")) return;
  const remaining = safeParse(STORAGE_KEY).filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(remaining));
  render();
}
list.addEventListener('click', (e) => {
  const btn = e.target.closest("button[data-id]");
  if (!btn) return;
  const id = btn.dataset.id;
  if (btn.classList.contains('btn--delete')) {
    deleteTask(id);
    return;
  };

  //for editing of task 
  if (btn.classList.contains('btn--edit')) {
    editTask(id);
  }
})
// function to edit task
// navigate to add.html with the id 
// add.html uses the id to look for the task object 
// it prefills the info in all the necessary fields in add.html
// the user changes and confirms update task button and it changes.
// but how does add.html knows i want to currently edit and save a previously created task.
function editTask(id) {
  window.location.href = `add.html?id=${id}`;
}


// filters: keep the visual state and aria-pressed in sync
const filterButtons = document.querySelectorAll(".filter");
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => {
      const on = b === btn;
      b.classList.toggle("selected", on);
      b.setAttribute("aria-pressed", String(on));
    });
    activeFilter = btn.dataset.filter;
    render();
  });
});

render();

