// navigation bar code, for navigating pages on the web
const navIcons = document.querySelectorAll(".icn-bg");
navIcons.forEach((selected) => {
  selected.addEventListener("click", (e) => {
    navIcons.forEach((selected) => selected.classList.remove("active"));
    selected.classList.add("active");
    window.location.href = `${selected.dataset.nav}.html`;
  });
});
