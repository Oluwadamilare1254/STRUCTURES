"use strict";

/* ==========================================================
   add.js — Add Task page
   Wrapped in an IIFE so nothing leaks into the global scope
   and can't clash with general.js.
   ========================================================== */
(() => {
  /* ---------- Config ---------- */
  const STORAGE_KEY = "task-details";
  const MAX_DESC = 200;
  const ERROR_ALERT_MS = 6000;
  const REDIRECT_MS = 900;
  const params = new URLSearchParams(window.location.search);
  const editId = params.get('id');
  let editedTask = null;
  const actionText = document.getElementById('actionText')



  // class names used by your CSS: change them here if you rename them
  const CLS = {
    active: "active", // schedule type cards
    selected: "selected", // day pills
    option: "selector", // same / different time toggle
    hide: "is-hiding",
    show: "is-visible",
  };

  const WEEK = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const ICONS = {
    error:
      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>',
    success:
      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/></svg>',
  };

  /* ---------- DOM (queried once) ---------- */
  const $ = (id) => document.getElementById(id);

  const form = $("form");
  const saveBtn = $("save-btn");

  const nameField = $("name");
  const descField = $("description");
  const dateField = $("date");
  const timeField = $("time");

  const dateBox = $("date-container");
  const timeBox = $("time-container");
  const daysBox = $("days-container");
  const dayTimesBox = $("dynamic-dayDate");

  const typeGroup = document.querySelector(".type-sect");
  const typeCards = [...typeGroup.querySelectorAll(".type-container")];
  const dayButtons = [...daysBox.querySelectorAll(".days")];
  const optionGroup = document.querySelector(".dynamic-selector");
  const optionButtons = [...optionGroup.querySelectorAll(".option")];

  // per-day time inputs and their rows: ids are mon / mon-con, tue / tue-con ...
  const dayInputs = {};
  const dayRows = {};
  for (const day of WEEK) {
    const key = day.slice(0, 3).toLowerCase();
    dayInputs[day] = $(key);
    dayRows[day] = $(`${key}-con`);
  }



  const alertBox = $("pop-alert");
  const alertIcon = $("icon-container");
  const alertMsg = $("msg");
  const alertClose = $("close-xmark");

  /* ---------- State: the single source of truth ---------- */
  const state = {
    type: "one-time",
    sameTime: false,
    days: new Set(),
  };

  /* ---------- Small helpers ---------- */
  function readJSON(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }


  function todayStr() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); // local, not UTC
    return d.toISOString().slice(0, 10);
  }

  // crypto.randomUUID only exists on https / localhost, so fall back for
  // testing on your phone over http://192.168.x.x
  function uuid() {
    if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }

  function setVisible(el, visible) {
    el.classList.toggle(CLS.hide, !visible);
    el.classList.toggle(CLS.show, visible);
  }

  /* ---------- Alerts ---------- */
  let alertTimer;

  function hideAlert() {
    clearTimeout(alertTimer);
    alertBox.classList.remove("error", "success");
  }

  function showAlert(kind, msg) {
    clearTimeout(alertTimer);
    alertBox.classList.remove("error", "success");
    alertBox.classList.add(kind);
    alertIcon.innerHTML = ICONS[kind];
    alertMsg.textContent = msg;
    if (kind === "error") alertTimer = setTimeout(hideAlert, ERROR_ALERT_MS);
  }

  alertBox.setAttribute("role", "alert");
  alertClose.setAttribute("role", "button");
  alertClose.setAttribute("tabindex", "0");
  alertClose.setAttribute("aria-label", "Dismiss message");
  alertClose.addEventListener("click", hideAlert);
  alertClose.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      hideAlert();
    }
  });

  /* ---------- Inline field errors ---------- */
  let errorCount = 0;

  function showError(host, msg, field) {
    let el = host.querySelector(":scope > .field-error");
    if (!el) {
      el = document.createElement("p");
      el.className = "field-error";
      el.id = `field-error-${++errorCount}`;
      el.setAttribute("role", "alert");
      host.append(el);
    }
    el.textContent = msg;
    if (field.matches("input, textarea")) {
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", el.id);
    }
  }

  function clearError(host) {
    host.querySelector(":scope > .field-error")?.remove();
    host.querySelectorAll("[aria-invalid]").forEach((input) => {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    });
  }

  function clearAllErrors() {
    form
      .querySelectorAll(".field-error")
      .forEach((el) => clearError(el.parentElement));
  }

  /* ---------- Render: state -> what is visible ---------- */
  function render() {
    const { type, sameTime, days } = state;


    const specific = type === "specific-days";

    setVisible(dateBox, type === "one-time");
    setVisible(daysBox, specific);
    setVisible(dayTimesBox, specific);
    // one shared time field, except for "specific days + different times"
    setVisible(timeBox, !specific || sameTime);

    for (const day of WEEK) {
      setVisible(dayRows[day], specific && !sameTime && days.has(day));
    }
  }


  function syncDays() {
    for (const btn of dayButtons) {
      const on = state.days.has(btn.dataset.day);
      btn.classList.toggle(CLS.selected, on);
      btn.setAttribute("aria-pressed", String(on));
    }
  }
  syncDays();

  function syncOptions() {
    for (const btn of optionButtons) {
      const on = btn.classList.contains("same-time") === state.sameTime;
      btn.classList.toggle(CLS.option, on);
      btn.setAttribute("aria-pressed", String(on));
    }
  }


  /* ---------- Schedule type (radio group) ---------- */
  function setType(card, { focus = false } = {}) {
    state.type = card.dataset.type;
    for (const c of typeCards) {
      const on = c === card;
      c.classList.toggle(CLS.active, on);
      c.setAttribute("aria-checked", String(on));
      c.tabIndex = on ? 0 : -1; // roving tabindex: arrows move between cards
    }
    if (focus) card.focus();
    clearAllErrors();
    render();
  }

  typeGroup.setAttribute("role", "radiogroup");
  typeGroup.setAttribute("aria-label", "Schedule type");
  typeCards.forEach((c) => c.setAttribute("role", "radio"));

  typeGroup.addEventListener("click", (e) => {
    const card = e.target.closest(".type-container");
    if (card) setType(card);
  });

  typeGroup.addEventListener("keydown", (e) => {
    const card = e.target.closest(".type-container");
    if (!card) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      e.key
    ];
    if (step) {
      e.preventDefault();
      const i = typeCards.indexOf(card);
      setType(typeCards[(i + step + typeCards.length) % typeCards.length], {
        focus: true,
      });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setType(card);
    }
  });

  /* ---------- Day pills ---------- */
  daysBox.addEventListener("click", (e) => {
    const btn = e.target.closest(".days");
    if (!btn) return;
    const day = btn.dataset.day;
    if (state.days.has(day)) state.days.delete(day);
    else state.days.add(day);
    clearError(daysBox);
    syncDays();
    render();

  });

  /* ---------- Same time / different times ---------- */
  function setSameTime(same) {
    if (!same && timeField.value) {
      // switching to different times: pre-fill the empty days so they can tweak
      for (const day of state.days) {
        if (!dayInputs[day].value) dayInputs[day].value = timeField.value;
      }
    } else if (same && !timeField.value) {
      // switching to same time: reuse the first time already typed
      const first = WEEK.find((d) => state.days.has(d) && dayInputs[d].value);
      if (first) timeField.value = dayInputs[first].value;
    }
    state.sameTime = same;
    clearAllErrors();
    syncOptions();
    render();
  }

  optionGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".option");
    if (btn) setSameTime(btn.classList.contains("same-time"));
  });

  /* ---------- Description counter ---------- */
  descField.maxLength = MAX_DESC;
  const counter = document.createElement("small");
  counter.className = "char-count";
  counter.setAttribute("aria-hidden", "true");
  descField.after(counter);
  const updateCounter = () => {
    counter.textContent = `${descField.value.length} / ${MAX_DESC}`;
  };

  /* ---------- Form pipeline: read -> validate -> build -> store ---------- */
  function readForm() {
    const days = WEEK.filter((d) => state.days.has(d)); // week order, not click order
    const dayTimes = Object.fromEntries(
      days.map((d) => [d, dayInputs[d].value])
    );
    return {
      name: nameField.value.trim(),
      desc: descField.value.trim(),
      type: state.type,
      date: dateField.value,
      time: timeField.value,
      days,
      dayTimes,
      sameTime: state.sameTime,
    };
  }
  readForm();
  // returns a list of { host, field, msg }; empty list means valid
  function validate(v) {
    const errors = [];
    const add = (host, field, msg) => errors.push({ host, field, msg });

    if (!v.name) add(nameField.parentElement, nameField, "Give your task a name");
    if (!v.desc) {
      add(descField.parentElement, descField, "Add a short description");
    }

    if (v.type === "one-time") {
      if (!v.date) add(dateBox, dateField, "Pick a date");
      if (!v.time) add(timeBox, timeField, "Pick a time");
      if (v.date && v.time && new Date(`${v.date}T${v.time}`) <= new Date()) {
        if (v.date < todayStr()) {
          add(dateBox, dateField, "That date has already passed");
        } else {
          add(timeBox, timeField, "That time has already passed today");
        }
      }
    }

    if (v.type === "everyday" && !v.time) {
      add(timeBox, timeField, "Pick a time");
    }

    if (v.type === "specific-days") {
      if (v.days.length === 0) {
        add(daysBox, dayButtons[0], "Select at least one day");
      } else if (v.sameTime) {
        if (!v.time) add(timeBox, timeField, "Pick a time for all selected days");
      } else {
        for (const day of v.days) {
          if (!v.dayTimes[day]) {
            add(dayRows[day], dayInputs[day], `Pick a time for ${day}`);
          }
        }
      }
    }

    return errors;
  }



  // add.html uses the id to look for the task object 
  // it prefills the info in all the necessary fields in add.html
  // the user changes and confirms update task button and it changes.
  // but how does add.html knows i want to currently edit and save a previously created task.
  function findEditId(id) {
    // do not run if there is no id in the url 
    if (!id) {
      return;
    }
    const taskArr = readJSON(STORAGE_KEY, []);
    const taskObj = taskArr.find(task => task.id === id);
    editedTask = taskObj;
    if (!taskObj) {
      return showAlert('error', 'Task not found');
    }
    actionText.textContent = "Edit Task";
    editFill(taskObj);
  }

  findEditId(editId);


  function editFill(task) {
    const card = typeCards.find(c => c.dataset.type === task.type);
    setType(card);
    nameField.value = task.name;
    descField.value = task.desc;
    if (task.type === 'one-time') {
      dateField.value = task.date;
      timeField.value = task.slots[0]["time"];
    };
    if (task.type === 'everyday') {
      timeField.value = task.slots[0]["time"];
    };
    if (task.type === "specific-days") {
      const days = task.slots.map((slot) => slot.day);
      //  days needs to be transformwed into a set to match 
      const daysSet = new Set(days);
      const times = task.slots.map((slot) =>
        slot.time);
      const timeSet = new Set(times);
      const sameTime = timeSet.size === 1;
      state.days = daysSet;
      state.sameTime = sameTime;
      if (state.sameTime) {
        timeField.value = task.slots[0]["time"]
      }
      else {
        for (const slot of task.slots) {
          const day = slot.day;
          const time = slot.time;
          dayInputs[day].value = time;
        }
      }
      syncDays();
      syncOptions();
      render();
    }
    return;
  }


  function buildTask(v) {
    const task = {
      id: editedTask ? editedTask.id : uuid(),
      name: v.name,
      desc: v.desc,
      type: v.type,
      date: null,
      slots: [], // every reminder time lives here
    };

    if (v.type === "one-time") {
      task.date = v.date;
      task.slots = [{ time: v.time }];
    } else if (v.type === "everyday") {
      task.slots = [{ time: v.time }];
    } else {
      task.slots = v.days.map((day) => ({
        day,
        time: v.sameTime ? v.time : v.dayTimes[day],
      }));
    }
    return task;
  }

  function saveTask(task) {
    const stored = readJSON(STORAGE_KEY, []);
    const tasks = Array.isArray(stored) ? stored : [];
    tasks.push(task);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); // may throw
  }

  function updateTask(task) {
    const stored = readJSON(STORAGE_KEY, []);
    const tasks = Array.isArray(stored) ? stored : [];
    const editIndex = tasks.findIndex(prevTask => prevTask.id === editedTask.id);
    if (editIndex === -1) {
      return false;
    }
    tasks[editIndex] = task;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); // may throw
    return true;
  }





  function applyDraft(d) {
    nameField.value = String(d.name ?? "").slice(0, 200);
    descField.value = String(d.desc ?? "").slice(0, MAX_DESC);
    timeField.value = d.time ?? "";
    if (d.date && d.date >= todayStr()) dateField.value = d.date;

    state.sameTime = Boolean(d.sameTime);
    for (const day of Array.isArray(d.days) ? d.days : []) {
      if (WEEK.includes(day)) state.days.add(day);
    }
    for (const [day, t] of Object.entries(d.dayTimes ?? {})) {
      if (dayInputs[day]) dayInputs[day].value = t;
    }
  }

  /* ---------- Live feedback ---------- */
  form.addEventListener("input", (e) => {
    const host = e.target.closest(".dyn-input, .form-group");
    if (host) clearError(host);
    if (e.target === descField) updateCounter();

  });

  /* ---------- Submit ---------- */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    hideAlert();
    clearAllErrors();

    const values = readForm();
    const errors = validate(values);

    if (errors.length) {
      for (const { host, field, msg } of errors) showError(host, msg, field);
      errors[0].field.focus();
      return;
    }

    saveBtn.disabled = true; // no double submits
    try {
      if (editedTask) {
        if (!(updateTask(buildTask(values)))) {
          showAlert('error', "This task no longer exists, so it can't be updated.Go back to your tasks.");
          return;
        }
      }
      else {
        saveTask(buildTask(values));
      }
    } catch (err) {
      saveBtn.disabled = false;
      showAlert(
        "error",
        "Couldn't save your task. Your browser storage may be full or blocked."
      );
      return;
    }


    showAlert("success", "Task saved. Taking you to your tasks…");
    setTimeout(() => {
      window.location.href = "view.html";
    }, REDIRECT_MS);
  });



  // default the toggle from the HTML, then let a draft override it
  state.sameTime =
    optionButtons
      .find((b) => b.classList.contains(CLS.option))
      ?.classList.contains("same-time") ?? false;

  dateField.min = todayStr();
  dateField.value = todayStr();



  const startCard =
    typeCards.find((c) => c.classList.contains(CLS.active)) ||
    typeCards[0];

  syncDays();
  syncOptions();
  updateCounter();
  setType(startCard);
})();