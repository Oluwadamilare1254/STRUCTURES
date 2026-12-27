//check if browser supports notification 
if (!("Notification" in window)) {
    alert("Your browser does not support desktop notifications.");

}
else if (Notification.permission === "denied") {
    alert('You denied access to Notification allow access in your browser site settings.');
}
async function requestNotificationPermission() {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
        alert('Notification permission granted');
    }
    else {
        alert('Notification access denied, you will not be able to recive Notification.');
    }

};


document.getElementById('enable-notifications-btn').addEventListener('click', requestNotificationPermission);

function checkNotifications() {
    const tasks = safeParse(STORAGE_KEY);
    const currentTime = new Date();
    const currentYear = currentTime.getFullYear();        // e.g., 2026
    const currentMonth = currentTime.getMonth() + 1;// 1-12 (getMonth() is 0-indexed, so Jan = 0)
    const currentDate = currentTime.getDate();
    const currentDay = currentTime.toLocaleDateString("en-US", { weekday: "long" });
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();

    tasks.forEach((task) => {
        task.slots.forEach((slot) => {
            const [slotHour, slotMinute] = slot.time.split(":").map(Number);
            const due = new Date(`${task.date}T${slot.time}`);
            const dueYear = due.getFullYear();
            const dueMonth = due.getMonth() + 1; // Months are zero-indexed
            const dueDate = due.getDate();
            console.log(`Checking task: ${task.name} at ${slot.time} on ${task.date}`);
            if (
                (task.type === "everyday" && slotHour === currentHour && slotMinute === currentMinute) || (task.type === "one-time" && dueDate === currentDate && dueMonth === currentMonth && dueYear === currentYear && slotHour === currentHour && slotMinute === currentMinute) || (task.type === "specific-days" && task.days.includes(currentDay) && slotHour === currentHour && slotMinute === currentMinute)
            ) {
                console.log(`Notification for task: ${task.name} at ${slot.time}`);
                showNotification(task);
            }
        });
    });
}

// Check notifications every minute
setInterval(checkNotifications, 60000);


function showNotification(task) {
    if (Notification.permission !== "granted") return;

    const notificationTitle = task.name || "Task Reminder";
    const notificationOptions = {
        body: task.desc || "Your task is due now.",
    };

    new Notification(notificationTitle, notificationOptions);
};

// everyday means when task is at a paticular time it will execute it does not matter the day. 
// one time means it should check the date and the time too when it matches it sends a reminder. 
// specific days means it should take note of the days in ascending order and take note of each time for each day.

