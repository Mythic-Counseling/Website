// Mythic Counseling of Florida — navigation, the interest form, motion and reading progress.
(function () {
  "use strict";

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var menuToggles = document.querySelectorAll(".site-nav__menu-toggle");

  function setNavOpen(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }

  function closeSubmenus(except) {
    menuToggles.forEach(function (btn) {
      if (btn !== except) btn.setAttribute("aria-expanded", "false");
    });
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNavOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    // Close the mobile panel when switching to the desktop layout.
    window.matchMedia("(min-width: 900px)").addEventListener("change", function (e) {
      if (e.matches) setNavOpen(false);
    });
  }

  menuToggles.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      closeSubmenus(btn);
      btn.setAttribute("aria-expanded", String(open));
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var openMenu = document.querySelector('.site-nav__menu-toggle[aria-expanded="true"]');
    if (openMenu) {
      closeSubmenus();
      openMenu.focus();
    } else if (toggle && toggle.getAttribute("aria-expanded") === "true") {
      setNavOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".site-nav__item--has-menu")) closeSubmenus();
  });

  // Links to a heading on the same page glide there instead of jumping, then
  // move keyboard focus to it. The header's height is left clear by
  // scroll-padding-top in main.css.
  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href*="#"]');
    if (!link || e.defaultPrevented || e.button !== 0 ||
        e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.pathname !== location.pathname || link.host !== location.host || link.hash.length < 2) return;
    var target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    setNavOpen(false);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    history.pushState(null, "", link.hash);
    if (!target.matches("a, button, input, select, textarea, [tabindex]")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });

  // Links written in content files that open a new tab say so to screen
  // readers, like the template-made ones do (sighted visitors see the ↗ that
  // main.css adds to every such link).
  document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
    if (/new tab/.test(link.textContent)) return;
    var note = document.createElement("span");
    note.className = "visually-hidden";
    note.textContent = " (opens in a new tab)";
    link.appendChild(note);
  });

  // Book Now interest form. A phone number or an email address is required,
  // and with both the visitor picks how to be contacted. With an endpoint (the
  // Google Apps Script in docs/booking-form-email.gs) the answers are posted
  // there in the background, without cookies, and Google emails them to the
  // practice; its reply can't be read across sites, so only a network failure
  // counts as an error. Without one, the answers open in the visitor's email app.
  document.querySelectorAll("[data-interest-form]").forEach(function (form) {
    var sent = form.querySelector("[data-form-sent]");
    var failed = form.querySelector("[data-form-error]");
    var button = form.querySelector('button[type="submit"]');
    var reach = form.querySelectorAll("[data-reach]");
    var preferred = form.querySelector("[data-preferred]");
    var preferredSet = preferred.querySelector("fieldset");
    var firstChoice = preferred.querySelector("input");
    // The submit handler checks the fields itself (below), so it can flag them
    // for screen readers; without JavaScript the browser still checks them.
    form.noValidate = true;

    function filled(input) { return input.value.trim() !== ""; }
    function phoneOk(value) {
      var digits = value.replace(/\D/g, "");
      return /^[\d\s().+-]+$/.test(value) && digits.length >= 10 && digits.length <= 15;
    }
    function valid(input) {
      if (!filled(input)) return false;
      if (input.dataset.reach === "phone") return phoneOk(input.value.trim());
      return input.validity.valid && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    }
    // At least one of phone and email; both → ask which they prefer. Each
    // opt-in box appears only once its field holds a valid address or number.
    function update() {
      var count = Array.prototype.filter.call(reach, filled).length;
      reach.forEach(function (input) {
        var message = count ? "" : form.dataset.needContact;
        if (input.dataset.reach === "phone" && filled(input) && !phoneOk(input.value.trim())) message = input.dataset.invalid;
        input.setCustomValidity(message);
        var optIn = input.parentNode.querySelector("[data-opt-in]");
        optIn.classList.toggle("is-open", valid(input));
        if (!valid(input)) optIn.querySelector("input").checked = false;
      });
      preferred.classList.toggle("is-open", count === 2);
      preferredSet.disabled = count < 2;
      firstChoice.required = count === 2;
    }
    reach.forEach(function (input) { input.addEventListener("input", update); });
    update();
    // Flag invalid fields for screen readers; after a first attempt to send,
    // the flags follow the visitor's corrections.
    function flag(field) {
      if (!field.willValidate || field.checkValidity()) field.removeAttribute("aria-invalid");
      else field.setAttribute("aria-invalid", "true");
    }
    ["input", "change"].forEach(function (type) {
      form.addEventListener(type, function () {
        if (form.dataset.tried) form.querySelectorAll("input, select, textarea").forEach(flag);
      });
    });

    // ?service=<file name> (from a service's Book now button) preselects it.
    var wanted = new URLSearchParams(location.search).get("service");
    var option = wanted && form.querySelector('select[name="service"] option[data-slug="' + wanted.replace(/[^\w-]/g, "") + '"]');
    if (option) option.selected = true;

    function done() {
      form.reset();
      delete form.dataset.tried;
      form.querySelectorAll("[aria-invalid]").forEach(function (field) { field.removeAttribute("aria-invalid"); });
      update();
      sent.hidden = false;
      sent.focus();
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      sent.hidden = true;
      failed.hidden = true;
      form.dataset.tried = "true";
      form.querySelectorAll("input, select, textarea").forEach(flag);
      if (!form.reportValidity()) return;
      if (form.querySelector(".contact-form__trap input").value) return;
      var data = new FormData(form);

      if (form.dataset.endpoint) {
        button.disabled = true;
        fetch(form.dataset.endpoint, {
          method: "POST",
          mode: "no-cors",
          credentials: "omit",
          body: new URLSearchParams(data)
        }).then(done).catch(function () {
          failed.hidden = false;
        }).then(function () {
          button.disabled = false;
        });
        return;
      }

      var lines = [];
      form.querySelectorAll("input[name], select[name], textarea[name]").forEach(function (field) {
        if (field.name === "website" || field.disabled || !data.get(field.name)) return;
        if ((field.type === "radio" || field.type === "checkbox") && !field.checked) return;
        var label = field.type === "radio" ? field.closest("fieldset").querySelector("legend")
          : field.closest("label") || form.querySelector('label[for="' + field.id + '"]');
        lines.push(label.textContent.replace(/\s+/g, " ").trim().replace(/[.:]$/, "") + ": " + (field.type === "checkbox" ? "Yes" : data.get(field.name)));
      });
      window.location.href = "mailto:" + form.dataset.email +
        "?subject=" + encodeURIComponent(form.dataset.subject + ": " + data.get("first_name") + " " + data.get("last_name")) +
        "&body=" + encodeURIComponent(lines.join("\n\n"));
      done();
    });
  });

  // Specialties: animate "Read more". With the View Transitions API the card
  // glides to its new size and position (and its neighbours move with it);
  // otherwise the revealed text grows open. Either way the new text is
  // briefly highlighted so the reader can see what was added.
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var cards = document.querySelectorAll(".specialty");
  cards.forEach(function (card, i) { card.style.viewTransitionName = "specialty-" + i; });

  document.querySelectorAll(".specialty__more > summary").forEach(function (summary) {
    var details = summary.parentElement;
    var rest = details.querySelector(".specialty__rest");

    summary.addEventListener("click", function (e) {
      e.preventDefault();
      var opening = !details.open;
      var toggle = function () {
        details.open = opening;
        rest.classList.toggle("is-revealed", opening);
      };

      if (reduceMotion.matches) {
        toggle();
      } else if (document.startViewTransition) {
        document.startViewTransition(toggle).finished.then(function () {
          if (!opening) details.closest(".specialty").scrollIntoView({ block: "nearest" });
        });
      } else if (opening) {
        toggle();
        rest.animate([{ height: "0px", opacity: 0 }, { height: rest.offsetHeight + "px", opacity: 1 }],
          { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" });
      } else {
        rest.animate([{ height: rest.offsetHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }],
          { duration: 260, easing: "ease-in" }).onfinish = toggle;
      }
    });
  });

  // Accordions (.disclosure): panels glide open and closed. Panels sharing a
  // name (the group topics) stay one-open-at-a-time; the name is removed so the
  // browser doesn't snap the others shut before they can animate.
  var groups = {};
  document.querySelectorAll("details.disclosure").forEach(function (details) {
    var name = details.getAttribute("name");
    if (name) {
      (groups[name] = groups[name] || []).push(details);
      details.removeAttribute("name");
      details.dataset.group = name;
    }
  });

  function setPanel(details, open) {
    var body = details.querySelector(".disclosure__body");
    if (details.open === open && !details.classList.contains("is-closing")) return;
    if (reduceMotion.matches || !body || !body.animate) { details.open = open; return; }

    if (details._anim) details._anim.cancel();
    if (open) {
      details.classList.remove("is-closing");
      details.open = true;
      details._anim = body.animate(
        [{ height: "0px", opacity: 0, overflow: "hidden" }, { height: body.offsetHeight + "px", opacity: 1, overflow: "hidden" }],
        { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" });
      details._anim.onfinish = function () { details._anim = null; };
    } else {
      details.classList.add("is-closing");
      details._anim = body.animate(
        [{ height: body.offsetHeight + "px", opacity: 1, overflow: "hidden" }, { height: "0px", opacity: 0, overflow: "hidden" }],
        { duration: 280, easing: "ease-in" });
      details._anim.onfinish = function () {
        details.open = false;
        details.classList.remove("is-closing");
        details._anim = null;
      };
    }
  }

  document.querySelectorAll("details.disclosure > summary").forEach(function (summary) {
    var details = summary.parentElement;
    summary.addEventListener("click", function (e) {
      e.preventDefault();
      var opening = !details.open || details.classList.contains("is-closing");
      setPanel(details, opening);
      if (opening && details.dataset.group) {
        groups[details.dataset.group].forEach(function (other) {
          if (other !== details && other.open) setPanel(other, false);
        });
      }
    });
  });

  // Scroll reveal: content fades up as it comes into view, items in a row one
  // after another.
  if (!reduceMotion.matches && "IntersectionObserver" in window) {
    var revealSelector = [
      ".section-head", ".section-title", ".philosophy > *", ".journey > *", ".approach > *",
      ".service-grid > *", ".testimonials > *", ".approach-band__cols > *", ".topics > *", ".specialties > *",
      ".table-wrap", ".post-list > *", ".post__body > *", ".post-nav", ".contact > *",
      ".closing__inner > *", ".site-footer__inner > *"
    ].join(", ");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        observer.unobserve(el);
        el.classList.add("is-visible");
        setTimeout(function () {
          el.classList.remove("reveal", "is-visible");
          el.style.removeProperty("--reveal-delay");
        }, 1100 + (parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0) * 1000);
      });
    }, { rootMargin: "0px 0px -8% 0px" });

    document.querySelectorAll(revealSelector).forEach(function (el) {
      var siblings = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.classList.add("reveal");
      if (siblings > 0) el.style.setProperty("--reveal-delay", Math.min(siblings, 4) * 0.09 + "s");
      observer.observe(el);
    });
  }

  // Reading progress: the boulder in the header climbs as you scroll down and
  // rolls back when you scroll up.
  var ascent = document.querySelector(".ascent");
  if (ascent) {
    var ticking = false;
    var update = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      ascent.style.setProperty("--p", p.toFixed(4));
      ascent.classList.toggle("is-moving", p > 0.01);
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }
})();
