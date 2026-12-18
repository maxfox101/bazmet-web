(function () {
  var form = document.getElementById("order-form");
  if (!form) return;

  var service = document.getElementById("service");
  var name = document.getElementById("name");
  var phone = document.getElementById("phone");
  var email = document.getElementById("email");
  var description = document.getElementById("description");
  var success = document.getElementById("order-success");

  var params = new URLSearchParams(window.location.search);
  var fromUrl = params.get("service") || params.get("product");
  if (fromUrl && service && !service.value) service.value = fromUrl;

  function showError(field, message) {
    field.classList.toggle("is-invalid", Boolean(message));
    var box = document.getElementById(field.id + "-error");
    if (box) box.textContent = message || "";
  }

  function digits(value) {
    return (value || "").replace(/\D/g, "");
  }

  function formatPhone(value) {
    var d = digits(value);
    if (!d) return "";
    if (d.charAt(0) === "8") d = "7" + d.slice(1);
    if (d.charAt(0) !== "7") d = "7" + d;
    d = d.slice(0, 11);
    var out = "+7";
    if (d.length > 1) out += " (" + d.slice(1, 4);
    if (d.length >= 4) out += ") " + d.slice(4, 7);
    if (d.length >= 7) out += " - " + d.slice(7, 9);
    if (d.length >= 9) out += " - " + d.slice(9, 11);
    return out;
  }

  function validName(value) {
    return /^[а-яёa-z\s-]{2,}$/i.test(value.trim());
  }

  function validPhone(value) {
    return digits(value).length === 11;
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value.trim());
  }

  function errorFor(field) {
    var value = field.value.trim();
    if (field === name) {
      if (!value) return "Заполните имя.";
      if (!validName(value)) return "Введите имя (не меньше 2 букв).";
      return "";
    }
    if (field === phone) {
      if (!value || digits(value).length <= 1) return "Заполните телефон.";
      if (!validPhone(value)) return "Введите номер полностью: +7 (___) ___ - __ - __";
      return "";
    }
    if (field === email) {
      if (!value) return "Заполните e-mail.";
      if (!validEmail(value)) return "Введите корректный e-mail, например example@mail.ru";
      return "";
    }
    return "";
  }

  function checkField(field) {
    showError(field, errorFor(field));
    return !errorFor(field);
  }

  phone.addEventListener("input", function () {
    phone.value = formatPhone(phone.value);
    showError(phone, "");
  });

  name.addEventListener("input", function () { showError(name, ""); });
  email.addEventListener("input", function () { showError(email, ""); });

  name.addEventListener("blur", function () { checkField(name); });
  phone.addEventListener("blur", function () { checkField(phone); });
  email.addEventListener("blur", function () { checkField(email); });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var ok = checkField(name) & checkField(phone) & checkField(email);
    if (!ok) return;

    var order = {
      service: service.value.trim(),
      name: name.value.trim(),
      phone: phone.value.trim(),
      email: email.value.trim(),
      description: description.value.trim(),
      date: new Date().toLocaleString("ru-RU")
    };

    try {
      var saved = JSON.parse(localStorage.getItem("bazmet-orders") || "[]");
      saved.push(order);
      localStorage.setItem("bazmet-orders", JSON.stringify(saved));
    } catch (err) {}

    form.hidden = true;
    if (success) {
      success.hidden = false;
      var who = document.getElementById("success-name");
      if (who) who.textContent = order.name;
    }
  });
})();
