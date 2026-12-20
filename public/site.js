const spin = document.querySelector(".spin");
if (spin) {
  let turn = 0;
  const rotate = degrees => {
    turn += degrees;
    spin.style.setProperty("--turn", turn + "deg");
  };

  spin.hidden = false;
  spin.addEventListener("click", () => rotate(157.5));
  for (const link of document.querySelectorAll(".landing .menu a")) {
    link.addEventListener("pointerenter", event => {
      if (event.pointerType !== "touch") rotate(22.5);
    });
    link.addEventListener("focus", () => {
      if (link.matches(":focus-visible")) rotate(22.5);
    });
  }
}

const copy = document.querySelector(".copy");
if (copy && navigator.clipboard?.writeText) {
  const email = document.querySelector(".email a");
  const feedback = document.querySelector(".copy-status");
  let reset;

  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email.textContent);
      copy.classList.add("copied");
      feedback.textContent = "email copied";
    } catch {
      window.getSelection()?.selectAllChildren(email);
      copy.classList.remove("copied");
      feedback.textContent = "email selected";
    }
    clearTimeout(reset);
    reset = setTimeout(() => {
      copy.classList.remove("copied");
      feedback.textContent = "";
    }, 2200);
  });
}
