function revealPaper() {
  const paper = document.getElementById(location.hash.slice(1));
  if (paper?.matches("details.paper")) paper.open = true;
}
revealPaper();
window.addEventListener("hashchange", revealPaper);
document.querySelector(".skip").addEventListener("click", () => {
  document.querySelector("main").focus();
});
