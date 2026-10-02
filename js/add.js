// general variables
// container for holding display message
const msgCon = document.getElementById("msg");
// container for date
const dateContainer = document.getElementById("date-container");

// container for days of the week
const daysContainer = document.getElementById("days-container");

// container for time
const timeContainer = document.getElementById("time-container");
// A list of days
const days = document.querySelectorAll(".days");
// task name input field
const taskNameField = document.getElementById("name");
// task description input field
const taskDescriptionField = document.getElementById("description");
// task date input field
const taskDateField = document.getElementById("date");
// task time input field
const taskTimeField = document.getElementById("time");
// save button element
const saveBtn = document.getElementById("save-btn");
// form element
const form = document.getElementById("form");

// pop-alert element
const popAlert = document.getElementById("pop-alert");
const iconContainer = document.getElementById("icon-container");
const closeXMark = document.getElementById("close-xmark");
const popMsg = document.getElementById("msg");

// container for the days element
const dayDateContainer = document.getElementById("dynamic-dayDate");

//same time container
const sameTimeField = document.getElementById("same");

const oneTimeSchedule = document.getElementById("oneTimeSchedule");
// const everydaySchedule = document.getElementById('everydaySchedule');
// const specificDaySchedule = document.getElementById('specificDaySchedule');

// specific time container variables
const monCon = document.getElementById("mon-con");
const tueCon = document.getElementById("tue-con");
const wedCon = document.getElementById("wed-con");
const thuCon = document.getElementById("thu-con");
const friCon = document.getElementById("fri-con");
const satCon = document.getElementById("sat-con");
const sunCon = document.getElementById("sun-con");
const sameTimeCon = document.getElementById("sameTime-con");

// days input field variables
const monInputField = document.getElementById("mon");
const tueInputField = document.getElementById("tue");
const wedInputField = document.getElementById("wed");
const thuInputField = document.getElementById("thu");
const friInputField = document.getElementById("fri");
const satInputField = document.getElementById("sat");
const sunInputField = document.getElementById("sun");

// visbility map for schedule type
const visibilityMap = {
  "one-time": {
    daysContainer: false,
    dateContainer: true,
    timeContainer: true,
    dayDateContainer: false,
  },
  everyday: {
    daysContainer: false,
    dateContainer: false,
    timeContainer: true,
    dayDateContainer: false,
  },
  "specific-days": {
    daysContainer: true,
    dateContainer: false,
    timeContainer: false,
    dayDateContainer: true,
  },
};
// icons
const icons = {
  error:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>',
  success:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check"><circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/></svg>',
};
// element day dictionary for storing days as keys and element variables as values
const elDay = {
  Monday: monCon,
  Tuesday: tueCon,
  Wednesday: wedCon,
  Thursday: thuCon,
  Friday: friCon,
  Saturday: satCon,
  Sunday: sunCon,
  "same-time": sameTimeCon,
};

const dayInputField = {
  Monday: monInputField,
  Tuesday: tueInputField,
  Wednesday: wedInputField,
  Thursday: thuInputField,
  Friday: friInputField,
  Saturday: satInputField,
  Sunday: sunInputField,
};

// type container changes how the data is accepted and how data is presented;
let scheduleType;
const typeContainer = document.querySelectorAll(".type-container");
typeContainer.forEach((select) => {
  select.addEventListener("click", (e) => {
    typeContainer.forEach((select) => select.classList.remove("selected"));
    e.currentTarget.classList.add("selected");
    scheduleType = e.currentTarget.dataset.type;

    // function accepting the input of schedule type
    dynamicSchedule(scheduleType);
    clear_input_field();
  });
});

function getScheduleType() {
  if(!scheduleType){
    scheduleType = 'one-time';
  }
  return scheduleType;
}

function dynamicSchedule(type) {
  // type is the parameter and state accesses the visibilityMap type currently clicked
  const state = visibilityMap[type];
  // if it's a falsy value the function exits
  if (!state) {
    console.warn(`unknown schedule type : ${type}`);
    return;
  }
  // if its a truthy value this function executes
  setVisible(daysContainer, state.daysContainer);
  setVisible(dateContainer, state.dateContainer);
  setVisible(timeContainer, state.timeContainer);
  setVisible(dayDateContainer, state.dayDateContainer);
}

// this clears all selected or filled input in the input field
function clear_input_field() {
  const clear_input = document.querySelectorAll(".clear-input");
  clear_input.forEach((selected_input) => {
    selected_input.value = "";
  });
}

// setVisible function which is called in dynamic schedule
function setVisible(el, visible) {
  // confirms if the visible returns true
  if (visible) {
    el.classList.remove("is-hiding");
    el.classList.add("is-visible");
    return true;
  } else {
    el.classList.remove("is-visible");
    el.classList.add("is-hiding");
    return false;
  }
}

// created a set
const pickedDays = new Set();
let wasSelected;

// days is a nodeList so i accessed all of them
days.forEach((s1) => {
  s1.addEventListener("click", (e) => {
    // dayPicked is to get the value of the day selected
    const dayPicked = e.currentTarget.dataset.day;
    s1.classList.toggle("selected");
    // this is to confirm if a day was selected
    wasSelected = s1.classList.contains("selected");
    // if a day was selected add the day picked to the set
    if (wasSelected) {
      pickedDays.add(dayPicked);
    }
    // if a day was not selected, delete it
    else {
      pickedDays.delete(dayPicked);
    }
    addDynamicTime(elDay, dayPicked, wasSelected);

    sameTimeClicked(elDay, pickedDays, isSameTime);

    // run this function to get the days
  });
});

function getDays() {
  return pickedDays;
}

function addDynamicTime(el, day, clicked) {
  // el is the parameter and day is the day picked, currentEl stores the value.
  //  gets the value which is a container element
  const currentEl = el[day];
  //  confirms if the currentEl returns false
  if (!currentEl) {
    console.warn(`unknown day : ${day}`);
    return;
  }
  //  confirms if the element was clicked
  else if (clicked) {
    currentEl.classList.remove("is-hiding");
    currentEl.classList.add("is-visible");
    return;
  }
  // if it wasn't clicked then perform the code below by hiding the element
  currentEl.classList.remove("is-visible");
  currentEl.classList.add("is-hiding");
}

// declare isSameTime variable
let isSameTime;
// timeOption is a nodeList so i accessed all of the options which are same time and different time
const timeOption = document.querySelectorAll(".option");
timeOption.forEach((option) => {
  option.addEventListener("click", (e) => {
    timeOption.forEach((option) => option.classList.remove("selector"));
    e.currentTarget.classList.add("selector");
    // isSameTime checks if isSameTime element is being clicked or selected
    isSameTime = e.currentTarget.classList.contains("same-time");
    // The function to be ran if an option is clicked
    sameTimeClicked(elDay, pickedDays, isSameTime);
  });
});
function getTimeType() {
  return isSameTime;
}

function sameTimeClicked(el, days, clicked) {
  // this is to clone the value of days which is a set into an array
  const dayList = [...days];

  // clicked returns a true or false based on if Same-time was selected
  if (clicked) {
    // this loops through all the values in dayList
    for (const eachDay of dayList) {
      // this accesses the container from the object elDay
      const selectedEl = el[eachDay];
      // removes the visible class and adds the hiding class
      selectedEl.classList.remove("is-visible");
      selectedEl.classList.add("is-hiding");
    }
    // adds the visible class to same time container and removes is hiding
    sameTimeCon.classList.add("is-visible");
    sameTimeCon.classList.remove("is-hiding");
    return;
  }
  // if different time is clicked same - time should be hidden and different time should display
  sameTimeCon.classList.remove("is-visible");
  sameTimeCon.classList.add("is-hiding");
  for (const eachDay of dayList) {
    const selectedEl = el[eachDay];
    selectedEl.classList.remove("is-hiding");
    selectedEl.classList.add("is-visible");
  }
}
// show alert function
function showAlert(cls, msg) {
  // add class
  popAlert.classList.add(cls);

  // add icon
  const icon = icons[cls];
  iconContainer.innerHTML = icon;

  // add message
  popMsg.textContent = msg;
}

closeXMark.addEventListener("click", () => {

  // remove element
  popAlert.classList.remove("error");
});

function validate_constant_taskname_taskdesc(taskName, taskDesc) {
  let isNameAndDescriptionValid = false;
  if (taskName !== "") {
    // store the task-name details
    localStorage.setItem("task-name", taskName);
  } else {
    // show error
    // return
    showAlert("error", "Task name cannot be blank");
    return;
  }
  
  if (taskDesc !== "") {
    localStorage.setItem("task-desc", taskDesc);
    isNameAndDescriptionValid = true;
  } else {
    showAlert("error", "Task description cannot be blank");
    return;
  }
  return isNameAndDescriptionValid;
}

// this function checks schedule type
function checkScheduleType(type) {
  let isUserValid = false;
  const taskDateValue = taskDateField.value;
  const taskTimeValue = taskTimeField.value;
  const sameTimeValue = sameTimeField.value;
  const sameTimeType = getTimeType();
  // this returns true if the one-time schdule contains a selected class
  if (oneTimeSchedule.classList.contains("selected")) {
    // check if time input is empty or date input is empty and specifically point user attention to it
    if (taskDateValue !== "") {
      localStorage.setItem("task-date", taskDateValue);
    } else {
      showAlert("error", "set a date for your task");
      return;
    }
    if (taskTimeValue !== "") {
      isUserValid = true;
      localStorage.setItem("task-time", taskTimeValue);
    } else {
      showAlert("error", "Set a time for your task");
      return
    }
    addNewDetail(type);
    return isUserValid;
  } else if (type === "everyday") {
    if (taskTimeValue !== "") {
      localStorage.setItem("task-time", taskTimeValue);
      isUserValid = true;
    } else {
      showAlert("error", "set a time for your task");
      return;
    }
      addNewDetail(type);
      return isUserValid;
  } else if (type === "specific-days") {
    let scheduledDays = [];
    
    // get day that are picked
    const dayValue = [...getDays()];
    // check if any day is selected
    const isAnyDaySelected = [...days].some((isSelected) =>
      isSelected.classList.contains("selected")
    );

    if (sameTimeType) {

      if (isAnyDaySelected) {
        for (singleDay of dayValue) {scheduledDays.push(singleDay)};
        if (sameTimeValue !== "") {
          isUserValid = true;
          localStorage.setItem("task-time", sameTimeValue);
          localStorage.setItem("days", JSON.stringify(scheduledDays));
        } else {
          showAlert("error", "set a time for your task");
          return;
        }
        addNewDetail(type);
        return isUserValid;
      } else {
        showAlert("error", "select a day");
        return ;
      }
    } else if (!sameTimeType) {
      let diffTimeValues = [];
      // check if any day is selected
      if (isAnyDaySelected) {
        for (singleDay of dayValue) {
          scheduledDays.push(singleDay);
          const timeValuesForDays = dayInputField[singleDay].value;

          if (timeValuesForDays !== "") {
            diffTimeValues.push(timeValuesForDays);
            isUserValid = true;
          } else {
            showAlert(
              "error",
              `set time for your ${singleDay.toLowerCase()} task`,
            );
            return;
          }
        }
        localStorage.setItem("days", JSON.stringify(scheduledDays));
        localStorage.setItem("diff-time", JSON.stringify(diffTimeValues));
        addNewDetail(type);
        return isUserValid;
      }
    } else {
      showAlert("error", "select a day");
      return ;
    }
  }
}
// AI suggestion 
function safeParse(key, fallback = []) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
const taskDetails = safeParse('task-details');

// // keys used as scratch space while building a task
const TEMP_KEYS = ['task-name','task-desc','task-date', 'task-time', 'task-days', 'diffTask-time'];
// // clears storage of TEMP_KEYS after being saved 
function clearStorage(){
  TEMP_KEYS.forEach(key=> localStorage.removeItem(key));
};
function addNewDetail(type) {
  
  const form  = {
    name: localStorage.getItem("task-name"),
    desc: localStorage.getItem("task-desc"),
    date: localStorage.getItem("task-date"),
    time: localStorage.getItem("task-time"),
    days: safeParse("days", []),
    diffTime: safeParse("diff-time", []),
  }
  const newTask = {
    id: crypto.randomUUID(),
    "taskName": localStorage.getItem("task-name"),
    "taskDesc": localStorage.getItem("task-desc"),
    "scheduleType": type
  };

  const builders = {
    'one-time': ()=> ({taskDate : form.date , taskTime : form.time}),
    'everyday': ()=> ({ taskTime : form.time}),
    'specific-days': ()=> getTimeType() ? {taskTime :form.time,taskDays :form.days } : { diffTaskTime : form.diffTime,taskDays :form.days}
  }


   Object.assign(newTask, builders[type]?.() ?? {});
  taskDetails.push(newTask);
  localStorage.setItem("task-details", JSON.stringify(taskDetails));
  clearStorage();
}


form.addEventListener("submit", (e) => {
  // prevent browser from refreshing when button is clicked
  e.preventDefault();

  // all values needed to be accepted and trimmed for white space
  const taskNameValue = taskNameField.value.trim();
  const taskDescValue = taskDescriptionField.value.trim();

  // get schedule type variable;
  const scheduleTypeValue = getScheduleType();
 

  // function to validate the task-name and task description
  const isTaskNameAndDescriptionValid = validate_constant_taskname_taskdesc(
    taskNameValue,
    taskDescValue,
  );
  if (isTaskNameAndDescriptionValid) {
  const isUserInputValid =  checkScheduleType(scheduleTypeValue);
   isUserInputValid ? window.location.href = 'view.html' : '';  
  };
  // make the page scroll to the top
});


// localStorage.clear();

