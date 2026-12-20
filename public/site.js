const spin = document.querySelector(".spin");
if (spin) {
  const aside = document.querySelector("#aside");
  const menu = document.querySelector(".landing .menu");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const facts = [
    "egypt → philadelphia → tokyo",
    "i started learning english at 15.",
    "i did translation work in high school.",
    "i really, really love teaching.",
    "i could talk about personality types for hours.",
    "",
  ];
  let turn = 0;
  let fact = -1;

  function reveal(text, degrees) {
    if (!reduceMotion.matches) {
      turn += degrees;
      spin.style.setProperty("--turn", turn + "deg");
      aside.getAnimations().forEach((animation) => animation.cancel());
      aside.animate(
        [{ opacity: 0, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }],
        { duration: 260, easing: "ease-out" },
      );
    }
    aside.textContent = text;
  }

  spin.hidden = false;
  spin.addEventListener("click", () => {
    fact = (fact + 1) % facts.length;
    reveal(facts[fact], 157.5);
  });

  function preview(event) {
    if (event.pointerType === "touch") return;
    if (event.type === "focusin" && !event.target.matches(":focus-visible")) return;
    const hint = event.target.dataset.hint;
    if (hint && hint !== aside.textContent) reveal(hint, 22.5);
  }

  function reset() {
    reveal(facts[fact] || "", 0);
  }

  menu.addEventListener("pointerover", preview);
  menu.addEventListener("pointerleave", reset);
  menu.addEventListener("focusin", preview);
  menu.addEventListener("focusout", (event) => {
    if (!menu.contains(event.relatedTarget)) reset();
  });
}
