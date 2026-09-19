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
const displayContainer = document.getElementById('display-container');
const taskDetails = JSON.parse(localStorage.getItem('task-details')) || [];
const listEl = document.getElementById('taskDetailContainer');
console.log(taskDetails);

function renderTaskCard(t){
  const days = (t['task-days'] || []).join(', ');
  return `
   <div class="task-card" id="task-card">
          <div class="top-details">
            <div class="name-desc">
              <h2>${t["task-name"]}</h2>
              <p>${t["task-desc"]}</p>
            </div>
            <div class="tag">${t["schedule-type"]}</div>
          </div>
          <div class="divider"></div>
          <div class="bottom-details">
            <div class="vital-details">
              <div class="time">
                <span class="meta-label">Time</span>
                <span class='meta-value chip-row'>${(t["task-time"] || t["diffTask-time"].map(dT=> `<span class='chip'>${dT}</span>`).join(' '))}</span>
              </div>
              <div class="day">
                <span class="meta-label">${t['task-days']? "days" : ''}</span>
                <span class='meta-value chip-row'>${(t['task-days']||[]).map(d => `<span class="chip">${d}</span>`).join(' ')}</span>
              </div>
              <div class="date">
                <span class="meta-label">${t['task-date']? "date" : ''}</span>
                <span class='meta-value'>${t['task-date']}</span>
              </div>
            </div>
            <div class="action-btn">
              <button class="btn btn--edit">Reschedule</button>
              <button class="btn btn--done">Mark Done</button>
            </div>
          </div>
        </div> 
  ` ;
}

function render(){
listEl.innerHTML = taskDetails.map(renderTaskCard).join('');
}
render();
        
        
        // localStorage.clear();

