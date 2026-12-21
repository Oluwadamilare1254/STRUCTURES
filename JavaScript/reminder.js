//check if browser supports notification 
if(!("Notification" in window)){
    alert("Your browser does not support desktop notifications.");
    
}
else if( Notification.permission === "denied"){
    alert('You denied access to Notification allow access in your browser site settings.');
}
async function requestNotificationPermission(){
const permission = await Notification.requestPermission();
if(permission === "granted"){
    alert('Notification permission granted');
}
else{
    alert('Notification access denied, you will not be able to recive Notification.');
}

};

function showNotification(object){
if(Notification.permission !=="granted") return;
// new Notification(object.name || "Task Reminder",{body:object.desc || "Your task is due now."});

}
// new Notification('Task Reminder',{body:"Your task is due now."})
showNotification(safeParse(STORAGE_KEY)[0])
document.getElementById('enable-notifications-btn').addEventListener('click',requestNotificationPermission);
