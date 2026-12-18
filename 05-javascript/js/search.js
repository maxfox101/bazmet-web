(function () {
  var input = document.getElementById("q");
  var results = document.getElementById("search-results");
  var status = document.getElementById("search-status");
  var type = document.getElementById("filter-type");
  var standard = document.getElementById("filter-standard");
  var material = document.getElementById("filter-material");
  var coating = document.getElementById("filter-coating");
  var reset = document.getElementById("filter-reset");
  var products = window.BAZMET_PRODUCTS || [];

  if (!results) return;

  function normalize(text) {
    return (text || "").toLowerCase().replace(/ё/g, "е");
  }

  function val(select) {
    return select ? select.value : "";
  }

  function findProducts() {
    var q = normalize(input ? input.value : "").trim();
    var typeVal = val(type);
    var standardVal = val(standard);
    var materialVal = val(material);
    var coatingVal = val(coating);

    return products.filter(function (item) {
      if (q) {
        var haystack = normalize(item.title + " " + (item.keywords || ""));
        if (haystack.indexOf(q) === -1) return false;
      }
      if (typeVal && item.type !== typeVal) return false;
      if (standardVal && item.standard !== standardVal) return false;
      if (materialVal && (item.materials || []).indexOf(materialVal) === -1) return false;
      if (coatingVal && (item.coatings || []).indexOf(coatingVal) === -1) return false;
      return true;
    });
  }

  function hasFilters() {
    return Boolean(
      (input && input.value.trim()) ||
      val(type) || val(standard) || val(material) || val(coating)
    );
  }

  function render() {
    var list = findProducts();
    results.innerHTML = "";

    if (status) {
      if (!list.length) {
        status.textContent = "По выбранным условиям ничего не найдено.";
      } else if (!hasFilters()) {
        status.textContent = "Все изделия: " + list.length + ". Можно сузить список фильтрами.";
      } else {
        status.textContent = "Найдено: " + list.length;
      }
    }

    list.forEach(function (item) {
      var article = document.createElement("article");
      article.className = "card";
      article.innerHTML =
        "<h3><a href=\"" + item.href + "\">" + item.title + "</a></h3>" +
        "<img src=\"" + item.img + "\" alt=\"" + item.title + "\">";
      results.appendChild(article);
    });
  }

  var params = new URLSearchParams(window.location.search);
  if (input && params.get("q") && !input.value) input.value = params.get("q");
  if (type && params.get("type")) type.value = params.get("type");
  if (standard && params.get("standard")) standard.value = params.get("standard");
  if (material && params.get("material")) material.value = params.get("material");
  if (coating && params.get("coating")) coating.value = params.get("coating");

  render();

  if (input) input.addEventListener("input", render);
  [type, standard, material, coating].forEach(function (select) {
    if (select) select.addEventListener("change", render);
  });

  if (reset) {
    reset.addEventListener("click", function () {
      if (input) input.value = "";
      if (type) type.value = "";
      if (standard) standard.value = "";
      if (material) material.value = "";
      if (coating) coating.value = "";
      render();
    });
  }
})();
