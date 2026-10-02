const navBar = document.getElementsByTagName("nav")[0];
const modeBtn = document.querySelectorAll('[name = "theme-btn"]');
const root = document.documentElement;
const darkBtn = document.getElementById('dark-mode');
const lightBtn = document.getElementById('light-mode');



let isToggled = false;
function myFunction(x) {
  isToggled = !isToggled;
  x.classList.toggle("change");
  isToggled ? (navBar.style.left = "0") : (navBar.style.left = "-70%");
}

const saved = localStorage.getItem("theme");
const systemPrefersDark = window.matchMedia("(prefers-color-scheme:dark)").matches;
const theme = saved || (systemPrefersDark ? "dark" : "light");
root.setAttribute("data-theme", theme);
setModeUI(theme)




modeBtn.forEach((mode) => {
  mode.addEventListener("click", (e) => {
    const specificBtn = e.currentTarget;
    const userTheme = e.currentTarget.dataset.name;
    root.setAttribute("data-theme", userTheme);
    localStorage.setItem("theme", userTheme);
    setModeUI(userTheme);
  });
});

function setModeUI(theme) {
  if (theme === 'light') {
    lightBtn.classList.add('select');
    darkBtn.classList.remove('select');
    return
  }
  else if (theme === 'dark') {
    darkBtn.classList.add('select');
    lightBtn.classList.remove('select');

  }
  else {
    return console.log('data not valid', theme);
  }
}


