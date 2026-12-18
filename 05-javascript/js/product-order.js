(function () {
  var btn = document.querySelector(".product-actions a.btn");
  var title = document.querySelector(".product-card h1");
  if (!btn || !title) return;
  btn.href = "order.html?product=" + encodeURIComponent(title.textContent.trim());
})();
