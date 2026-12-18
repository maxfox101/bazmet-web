(function () {
  var overlay = document.createElement("div");
  overlay.className = "lightbox";
  overlay.innerHTML =
    '<button type="button" class="lightbox-close" aria-label="Закрыть">&times;</button>' +
    '<img alt="">';
  document.body.appendChild(overlay);

  var big = overlay.querySelector("img");
  var closeBtn = overlay.querySelector(".lightbox-close");

  function close() {
    overlay.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  function open(src, alt) {
    big.src = src;
    big.alt = alt || "";
    overlay.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  document.addEventListener("click", function (event) {
    var img = event.target.closest("main img");
    if (!img || img.closest(".category-carousel")) return;
    event.preventDefault();
    open(img.src, img.alt);
  });

  overlay.addEventListener("click", function (event) {
    if (event.target === overlay || event.target === closeBtn) close();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") close();
  });
})();
