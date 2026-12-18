(function () {
  var root = document.querySelector("[data-carousel]");
  if (!root) return;

  var track = root.querySelector(".carousel-track");
  var slides = Array.prototype.slice.call(root.querySelectorAll(".carousel-slide"));
  var prev = root.querySelector(".carousel-prev");
  var next = root.querySelector(".carousel-next");
  var dots = root.querySelector(".carousel-dots");
  var index = 0;
  var timer;

  slides.forEach(function (slide, i) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "carousel-dot";
    button.setAttribute("aria-label", slide.querySelector("h3").textContent);
    button.addEventListener("click", function () {
      go(i);
    });
    dots.appendChild(button);
  });

  function go(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = "translateX(-" + index * 100 + "%)";
    Array.prototype.forEach.call(dots.children, function (dot, n) {
      var active = n === index;
      dot.classList.toggle("is-active", active);
      if (active) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
    restart();
  }

  var DELAY = 4000;

  function restart() {
    clearInterval(timer);
    timer = setInterval(function () {
      go(index + 1);
    }, DELAY);
  }

  prev.addEventListener("click", function () {
    go(index - 1);
  });

  next.addEventListener("click", function () {
    go(index + 1);
  });

  root.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") go(index - 1);
    if (event.key === "ArrowRight") go(index + 1);
  });

  go(0);
})();
