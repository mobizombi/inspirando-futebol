document.addEventListener("DOMContentLoaded", function () {
  var toggle = document.querySelector("[data-tt-nav-toggle]");
  var panel = document.querySelector("[data-tt-mobile-panel]");

  if (!toggle || !panel) {
    return;
  }

  var closePanel = function () {
    toggle.setAttribute("aria-expanded", "false");
    panel.classList.remove("is-open");
  };

  toggle.addEventListener("click", function () {
    var isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
    panel.classList.toggle("is-open", !isOpen);
  });

  panel.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closePanel);
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 860) {
      closePanel();
    }
  });
});
