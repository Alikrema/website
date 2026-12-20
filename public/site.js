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
