import "./gtm-code.js";

/**
 * how to use:
 *
  <button
    data-gtm="start_quiz"
    data-gtm-params='{"source": "landing_header"}'>
    start test
  </button>

  OR

  <a
    href="./quiz.html"
    data-gtm="open_discord"
    data-gtm-params='{"source": "footer"}'>
    discord
  </a>

  pushes { event: "start_quiz", source: "landing_header" } to dataLayer,
  catch it in GTM with a "Custom Event" trigger

  any other button / link without data-gtm is pushed as
  { event: "ui_click", click_text, click_id, click_href }
  so nothing is lost; give it a data-gtm to get a proper name

  # GTM dataLayer reference
  https://developers.google.com/tag-platform/tag-manager/datalayer

 */

export function gtmPush(data) {
  window.dataLayer = window.dataLayer || [];
  console.log(`🏷️ gtm`, data);
  window.dataLayer.push(data);
}

function getParams($el) {
  if (!$el.dataset.gtmParams) return {};
  try {
    return JSON.parse($el.dataset.gtmParams);
  } catch (err) {
    console.error("Invalid JSON in data-gtm-params", $el);
    return {};
  }
}

// capture phase: runs before the element's own handlers,
// so params reflect the state at the moment of the click (e.g. question number)
document.addEventListener(
  "click",
  function (event) {
    const $gtmEl = event.target.closest("[data-gtm]");

    if ($gtmEl) {
      const eventName = $gtmEl.dataset.gtm;
      if (!eventName) return;

      gtmPush({ event: eventName, ...getParams($gtmEl) });
      return;
    }

    // fallback: any other clickable thing, real user clicks only
    // (code calls .click() on question buttons when navigating)
    if (!event.isTrusted) return;

    const $clickable = event.target.closest("a, button, [role='button']");
    if (!$clickable) return;

    gtmPush({
      event: "ui_click",
      click_text: ($clickable.textContent || "")
        .trim()
        .replace(/\s+/g, " ")
        .slice(0, 60),
      click_id: $clickable.id || undefined,
      click_href: $clickable.getAttribute("href") || undefined,
    });
  },
  true,
);
