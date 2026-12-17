const records = [
  { team: "Design", id: "D12", open: true, title: "Review the mobile layout" },
  { team: "Design", id: "D15", open: true, title: "Prepare a contrast check" },
  {
    team: "Design",
    id: "D08",
    decision: true,
    title: "Use a single-column mobile layout",
  },
  {
    team: "Operations",
    id: "O17",
    open: true,
    title: "Update the on-call schedule",
  },
  {
    team: "Operations",
    id: "O11",
    decision: true,
    title: "Publish the on-call schedule on Fridays",
  },
];
function showAnswer() {
  const team = document.querySelector("#team").value;
  const counting = document.querySelector("#question").value === "open";
  const matches = records.filter(
    (record) =>
      record.team === team && (counting ? record.open : record.decision),
  );
  document.querySelector("#answer").textContent = counting
    ? team +
      " has " +
      matches.length +
      " open " +
      (matches.length === 1 ? "task." : "tasks.")
    : matches[0].title + ".";
  document.querySelector("#sources").replaceChildren(
    ...matches.map((record) => {
      const item = document.createElement("li");
      item.textContent = record.id + " · " + record.title;
      return item;
    }),
  );
}
document
  .querySelectorAll("select")
  .forEach((control) => control.addEventListener("change", showAnswer));
showAnswer();
