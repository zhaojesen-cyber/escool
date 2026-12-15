import { selector, defaults, matches, quote } from "./selector.js";
import { calculator, costResult, blankCost } from "./cost.js";
import { select, demand } from "./rules.js";
import { priceText, todayWib } from "./prices.js";

export function mountTools(c, listen, openModal) {
  const { state, PRODUCTS, T } = c;
  const $ = (s) => document.querySelector(s);
  const show = (id, html) => {
    const section = $(id);
    if (section) {
      section.outerHTML = html;
      $(id).scrollIntoView({ block: "start" });
    }
  };
  function update() {
    if ($("#matches")) $("#matches").innerHTML = matches(c);
    for (const slot of document.querySelectorAll("[data-price]"))
      slot.textContent = priceText(state.prices[slot.dataset.price], T);
  }
  if (["products", "product", "solutions"].includes(c.route.page)) {
    let active = true,
      expiry;
    function expire() {
      if (
        !active ||
        !Object.values(state.prices).some((x) => x.date !== todayWib())
      )
        return;
      state.prices = {};
      update();
      refresh();
    }
    const refresh = async () => {
      const hadData = Object.keys(state.prices).length > 0;
      try {
        const res = await fetch("/api/prices", { credentials: "omit" });
        const prices = res.ok ? await res.json() : {};
        if (!active) return;
        state.prices = Object.fromEntries(
          PRODUCTS.map((p) => [p.id, prices?.[p.id]]).filter(
            ([, x]) =>
              x?.date === todayWib() &&
              Number.isSafeInteger(x.amount) &&
              x.amount > 0,
          ),
        );
      } catch {
        if (active) state.prices = {};
      }
      if (active && (Object.keys(state.prices).length || hadData)) {
        update();
        clearTimeout(expiry);
        expiry = setTimeout(
          expire,
          86400000 - ((Date.now() + 7 * 3600000) % 86400000) + 100,
        );
      }
    };
    refresh();
    listen(document, "visibilitychange", () => {
      if (!document.hidden) expire();
    });
    c.stopPrices = () => {
      active = false;
      clearTimeout(expiry);
    };
  }
  if (c.route.page !== "solutions") return;
  listen(document, "input", (e) => {
    const el = e.target,
      k = el.dataset.field;
    if (!k) return;
    const value =
      el.tagName === "SELECT"
        ? el.value
        : el.validity.badInput
          ? NaN
          : el.value === ""
            ? null
            : el.validity.valid
              ? Number(el.value)
              : NaN;
    if (el.closest("#selector")) {
      state.selection[k] = value;
      $("#matches").innerHTML = matches(c);
    } else if (el.closest("#cost")) {
      if (k === "model") {
        const { use, unit, days, meter } = state.roi;
        state.roi = { model: value, use, unit, days, meter };
        $("#cost").outerHTML = calculator(c);
        $("#cost select").focus({ preventScroll: true });
      } else {
        state.roi[k] = value;
        $("#cost-result").innerHTML = costResult(c);
      }
    }
  });
  listen(document, "click", (e) => {
    const el = e.target.closest("[data-tool]");
    if (!el) return;
    const { tool, id } = el.dataset,
      v = state.selection;
    switch (tool) {
      case "wizard":
        v.step = v.step ? 0 : 1;
        break;
      case "prev":
        v.step--;
        break;
      case "next":
        if (v.step === 1 ? !demand(v) : !select(PRODUCTS, v, state.prices)) {
          $("#matches").scrollIntoView({ block: "center" });
          return;
        }
        v.step++;
        break;
      case "kg":
      case "cups":
        v.mode = tool;
        break;
      case "reset":
        state.selection = defaults(state.scenario);
        break;
      case "example":
        Object.assign(v, {
          cups: Number(id),
          peak: null,
          margin: 25,
          grams: 150,
        });
        break;
      case "quote": {
        const prefill = quote(c, id);
        if (prefill) openModal("inquiry", { prefill });
        return;
      }
      case "cost": {
        const r = select(PRODUCTS, v, state.prices);
        if (!r?.possible.some((x) => x.p.id === id)) return;
        const { use, unit, days, model } = state.roi;
        state.roi = {
          ...(model === id ? state.roi : { unit, days }),
          model: id,
          use: r.need.daily,
          replace:
            model === id && use === r.need.daily ? state.roi.replace : null,
        };
        show("#cost", calculator(c));
        return;
      }
      case "meter":
        state.roi.meter = !state.roi.meter;
        $("#cost").outerHTML = calculator(c);
        $('#cost [data-tool="meter"]').focus({ preventScroll: true });
        return;
      case "clear-cost":
        state.roi = blankCost();
        show("#cost", calculator(c));
        return;
      default:
        return;
    }
    show("#selector", selector(c));
    $("#selector [data-field],#selector .match a")?.focus({
      preventScroll: true,
    });
  });
}
