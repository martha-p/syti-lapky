/*
 * Навігатор репо. Будує бокове меню з _nav/tree.js.
 *
 * Підключення (в кінці <body> кожної HTML-сторінки):
 *   <script src="../_nav/nav.js" data-root="../"></script>
 * data-root — шлях від цієї сторінки до кореня репо ("./", "../", "../../" ...).
 * Стилі (_nav/nav.css) і дерево (_nav/tree.js) скрипт підвантажує сам.
 * Працює і з диска (file://), і на GitHub Pages.
 */
(function () {
  var script = document.currentScript;
  var root = (script && script.getAttribute("data-root")) || "./";
  if (root.charAt(root.length - 1) !== "/") root += "/";

  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = root + "_nav/nav.css";
  document.head.appendChild(css);

  function loadTree(done) {
    if (window.SL_NAV_TREE) return done();
    var s = document.createElement("script");
    s.src = root + "_nav/tree.js";
    s.onload = done;
    s.onerror = function () {
      console.error("[nav] Не вдалося завантажити " + s.src + ". Перевір data-root.");
    };
    document.head.appendChild(s);
  }

  // Порівнюємо адреси без index.html, ?query і #hash.
  function norm(href) {
    var u = new URL(href, location.href);
    return u.protocol + "//" + u.host + u.pathname.replace(/index\.html$/, "");
  }
  var here = norm(location.href);

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function renderList(nodes) {
    var ul = el("ul", "sl-nav__list");
    nodes.forEach(function (node) {
      var li = el("li", "sl-nav__item");
      if (node.branch) {
        li.classList.add("sl-nav__branch");
        li.appendChild(el("div", "sl-nav__branch-title", node.branch));
      } else {
        var a = el("a", "sl-nav__link", node.title);
        a.href = root + node.path;
        if (norm(a.href) === here) {
          a.classList.add("is-current");
          a.setAttribute("aria-current", "page");
        }
        li.appendChild(a);
      }
      if (node.children && node.children.length) li.appendChild(renderList(node.children));
      ul.appendChild(li);
    });
    return ul;
  }

  function build() {
    var nav = el("nav", "sl-nav");
    nav.id = "sl-nav";
    nav.setAttribute("aria-label", "Навігатор репо");
    nav.appendChild(el("div", "sl-nav__head", "Ситі Лапки · репо"));
    nav.appendChild(renderList(window.SL_NAV_TREE || []));

    var toggle = el("button", "sl-nav__toggle", "☰");
    toggle.type = "button";
    toggle.setAttribute("aria-controls", "sl-nav");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Показати навігатор");
    toggle.addEventListener("click", function () {
      var open = document.documentElement.classList.toggle("sl-nav-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    document.body.insertBefore(nav, document.body.firstChild);
    document.body.insertBefore(toggle, nav);
    document.documentElement.classList.add("sl-nav-on");

    var cur = nav.querySelector(".is-current");
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest" });
  }

  function start() { loadTree(build); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
