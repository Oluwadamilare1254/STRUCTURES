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



// type container changes how the data is accepted and how data is presented;
const typeContainer = document.querySelectorAll('.type-container')
typeContainer.forEach(select => {
    select.addEventListener('click', (e) => {
        typeContainer.forEach(select => select.classList.remove('selected'));
        e.currentTarget.classList.add('selected');
        dynamicSchedule(e.currentTarget.dataset.type);
    })
});


const visibilityMap = {
    'one-time': { daysContainer: false, dateContainer: true, timeContainer: true,dayDateContainer:false },
    'everyday': { daysContainer: false, dateContainer: false, timeContainer: true, dayDateContainer:false },
    'specific-days': { daysContainer: true, dateContainer: false, timeContainer: false, dayDateContainer:true}

};

function setVisible(el, visible) {
    if (visible) {
        el.classList.remove('is-hiding');
        el.classList.add('is-visible');

    }
    else {
        el.classList.remove('is-visible');
        el.classList.add('is-hiding');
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


days.forEach(
    s1 => {
        s1.addEventListener('click', (e) => {
            s1.classList.toggle('selected');
            const dayPicked = e.currentTarget.dataset.day;
            specificDayTime(dayPicked);
        })
    }
);
function specificDayTime(day) {
    const specificDateContainer = document.createElement('div');
    specificDateContainer.className = 'form-group'
    const dynamicDay = document.createElement('span');
    dynamicDay.textContent = day;
    const time = document.createElement('input');
    time.setAttribute('type', 'time');
    
    
    dayDateContainer.appendChild(specificDateContainer);
    specificDateContainer.appendChild(dynamicDay);
    specificDateContainer.appendChild(time)

}

const timeOption = document.querySelectorAll('.option');
timeOption.forEach(
    O=>{
        O.addEventListener('click',(e)=>{
        timeOption.forEach(O=> O.classList.remove('selector'));
        e.currentTarget.classList.add('selector')

        })
    }
)
// input validation
// one time selection handles date and time
// everyday selection handles only time
// specific days handles days of the week and time









