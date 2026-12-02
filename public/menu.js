const menuToggle = document.querySelector(".menu-toggle");
const mainMenu = document.querySelector("#main-menu");

menuToggle.addEventListener("click", () => {
  const isOpen = mainMenu.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", isOpen);
});