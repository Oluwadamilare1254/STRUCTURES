// // get the previously stored data
// let saved_task_detail = JSON.parse(localStorage.getItem("taskDetails"));

// console.log(saved_task_detail);
// // console.log('this is',saved_task_detail[22]['task_name'])

// // variables
// const container = document.getElementById("task-container");
// console.log(container);

// // inputing values into the container
// for (let count = 0; count < saved_task_detail.length; count++) {
//   container.insertAdjacentHTML(
//     "beforeend",
//     ` <div class="task">
//                 <div class="divider"></div>
//                 <span class="time-container">${saved_task_detail[count]["task_time"]}</span>
//                 <div class="couple-details">
//                     <h1 class="task-name-container">${saved_task_detail[count]["task_name"]}</h1>
//                     <div class="schedule-type">
//                         <span class="type-name">One-Time</span>
//                     </div>
//                     <p class="task-description-container">${saved_task_detail[count]["task_description"]}</p>
//                 </div>
//             </div>`
//   );
// }
const displayContainer = document.getElementById("display-container");
const taskDetails = JSON.parse(localStorage.getItem("task-details")) || [];
const listEl = document.getElementById("taskDetailContainer");
console.log(taskDetails);

function renderTaskCard(t) {
  return `
   <div class="task-card" data-id="${t.id}">
          <div class="top-details">
            <div class="name-desc">
              <h2>${t.taskName}</h2>
              <p>${t.taskDesc}</p>
            </div>
            <div class="tag">${t.scheduleType}</div>
          </div>
          <div class="divider"></div>
          <div class="bottom-details">
            <div class="vital-details">
              <div class="time">
                <span class="meta-label">Time</span>
                <span class='meta-value chip-row'>${t.taskTime || t.diffTaskTime?.map((dT) => `<span class='chip'>${dT}</span>`).join(" ")}</span>
              </div>
              <div class="day">
                <span class="meta-label">${t.taskDays ? "days" : ""}</span>
                <span class='meta-value chip-row'>${(t.taskDays || []).map((d) => `<span class="chip">${d}</span>`).join(" ")}</span>
              </div>
              <div class="date">
                <span class="meta-label">${t.taskDate ? "date" : ""}</span>
                <span class='meta-value'>${t.taskDate || ""}</span>
              </div>
            </div>
            <div class="action-btn">
              <button class="btn btn--edit">Reschedule</button>
              <button class="btn btn--done">Mark Done</button>
            </div>
          </div>
        </div> 

  `;
}

function render() {
  listEl.innerHTML = taskDetails.map(renderTaskCard).join("");
}
render();

// function getDueDate() {
//   return new Date();
// }

// const DAY_NUMBERS = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };

// function getSchedule(task) {
//   if (task.scheduleType === "everday") {
//     return [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, time: taskTime }));
//   }

//   if (task.scheduleType === "specific-days") {
//     const days = task.taskDays;
//     return days.map((name, i) => ({
//       day: DAY_NUMBERS[String(name).toLowerCase().slice(0, 3)],

//       // get time also but distinguish if it's same time or different time
//       time: task.diffTaskTime ? task.diffTaskTime[i] : task.taskTime,
//     }));
//   }
//   return [];
// }

// console.log(getSchedule(taskDetails[6]));

// function getNextDue(task) {
//   if (task.scheduleType === "one-time") {
//     return new Date(`${task.taskDate}T${task.taskTime}`);
//   }
//   const times = getSchedule(task).map((s) => nextOccurrence(s.day, s.time));
//   return new Date(Math.min(...times));
// }
// console.log(getNextDue(taskDetails[7]));
