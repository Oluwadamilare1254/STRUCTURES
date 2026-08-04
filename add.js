const dateContainer = document.getElementById('date-container');
const daysContainer = document.getElementById('days-container');
const timeContainer = document.getElementById('time-container');
const days = document.querySelectorAll('.days');
const taskNameField = document.getElementById('name');
const taskDescriptionField = document.getElementById('description')
const taskDateField = document.getElementById('date');
const taskTimeField = document.getElementById('time');
const saveBtn = document.getElementById('save-btn');
const dayDateContainer = document.getElementById('dynamic-dayDate');

// specific time container variables 
const monCon = document.getElementById('mon-con');
const tueCon = document.getElementById('tue-con');
const wedCon = document.getElementById('wed-con');
const thuCon = document.getElementById('thu-con');
const friCon = document.getElementById('fri-con');
const satCon = document.getElementById('sat-con');
const sunCon = document.getElementById('sun-con');
const sameTimeCon = document.getElementById('sameTime-con');

const visibilityMap = {
    'one-time': { daysContainer: false, dateContainer: true, timeContainer: true, dayDateContainer: false },
    'everyday': { daysContainer: false, dateContainer: false, timeContainer: true, dayDateContainer: false },
    'specific-days': { daysContainer: true, dateContainer: false, timeContainer: false, dayDateContainer: true }
};

const elDay = {
    'Monday': monCon,
    'Tuesday': tueCon,
    'Wednesday': wedCon,
    'Thursday': thuCon,
    'Friday': friCon,
    'Saturday': satCon,
    'Sunday': sunCon,
    'same-time': sameTimeCon
}

// type container changes how the data is accepted and how data is presented;
const typeContainer = document.querySelectorAll('.type-container')
typeContainer.forEach(select => {
    select.addEventListener('click', (e) => {
        typeContainer.forEach(select => select.classList.remove('selected'));
        e.currentTarget.classList.add('selected');
        dynamicSchedule(e.currentTarget.dataset.type);
    })
});

function setVisible(el, visible) {
    if (visible) {
        el.classList.remove('is-hiding');
        el.classList.add('is-visible');
        return true;

    }
    else {
        el.classList.remove('is-visible');
        el.classList.add('is-hiding');
        return false;
    }
}

function dynamicSchedule(type) {
    const state = visibilityMap[type];

    if (!state) {
        console.warn(`unknown schedule type : ${type}`);
        return;
    }
    setVisible(daysContainer, state.daysContainer);
    setVisible(dateContainer, state.dateContainer);
    setVisible(timeContainer, state.timeContainer);
    setVisible(dayDateContainer, state.dayDateContainer);
};
const pickedDays = new Set();
days.forEach(
    s1 => {
        s1.addEventListener('click', (e) => {
            // console.log(wasSelected);
            const dayPicked = e.currentTarget.dataset.day;
            s1.classList.toggle('selected');
            const wasSelected = s1.classList.contains('selected');
            console.log(wasSelected);
            console.log('Inside Listener,dayPicked =', pickedDays);
            if (wasSelected) {
                pickedDays.add(dayPicked);
            } else {
                pickedDays.delete(dayPicked);
            }
            addDynamicTime(elDay, dayPicked, wasSelected);

            sameTimeClicked(elDay, pickedDays, isSameTime)
        })
    }
);

// console.log(dayPicked)

function addDynamicTime(el, day, clicked) {
    const currentEl = el[day];

    if (!currentEl) {
        console.warn(`unknown day : ${day}`);
        return;
    }
    else if (clicked) {
        currentEl.classList.remove('is-hiding');
        currentEl.classList.add('is-visible');
        return;
    }

    currentEl.classList.remove('is-visible');
    currentEl.classList.add('is-hiding');
}


let isSameTime;

const timeOption = document.querySelectorAll('.option');
timeOption.forEach(
    option => {
        option.addEventListener('click', (e) => {
            timeOption.forEach(option => option.classList.remove('selector'));
            e.currentTarget.classList.add('selector');
            isSameTime = e.currentTarget.classList.contains('same-time');
            console.log(isSameTime);
            sameTimeClicked(elDay, pickedDays, isSameTime);
            // console.log(dayPicked);

        })
    }
);


function sameTimeClicked(el, days, clicked) {
    console.log(days)
    const dayList = [...days];


    if (clicked) {
        for (const eachDay of dayList) {
            const selectedEl = el[eachDay];
            selectedEl.classList.remove('is-visible');
            selectedEl.classList.add('is-hiding');
            console.log(selectedEl);
        }
        sameTimeCon.classList.add('is-visible');
        sameTimeCon.classList.remove('is-hiding');
        return;
    }

    sameTimeCon.classList.remove('is-visible');
    sameTimeCon.classList.add('is-hiding');
    for (const eachDay of dayList) {
        const selectedEl = el[eachDay];
        selectedEl.classList.remove('is-hiding');
        selectedEl.classList.add('is-visible');
        console.log(selectedEl);
    }

}






// input validation
// one time selection handles date and time
