(() => {
  "use strict";

  const home = document.getElementById("home");
  const practice = document.getElementById("practice");
  const nameForm = document.getElementById("nameForm");
  const playerName = document.getElementById("playerName");
  const nameHint = document.getElementById("nameHint");
  const backBtn = document.getElementById("backBtn");
  const defaultHint = nameHint.textContent;
  const nameKey = "doodleClub.playerName";

  function cleanName(value) {
    return value.replace(/[\x00-\x1f\x7f-\x9f]/g, "").trim();
  }

  try {
    const saved = localStorage.getItem(nameKey);
    if (saved && saved.length <= 16) playerName.value = cleanName(saved);
  } catch {
    // Practice also works when browser storage is disabled.
  }

  playerName.addEventListener("input", () => {
    playerName.removeAttribute("aria-invalid");
    nameHint.textContent = defaultHint;
  });

  nameForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = cleanName(playerName.value);
    if (!name || name.length > 16) {
      playerName.setAttribute("aria-invalid", "true");
      nameHint.textContent = "Enter a name with 1–16 characters.";
      playerName.focus();
      return;
    }

    playerName.value = name;
    try {
      localStorage.setItem(nameKey, name);
    } catch {
      // Keep the name in the form for this session.
    }
    document.getElementById("displayName").textContent = name;
    home.hidden = true;
    practice.hidden = false;
    backBtn.focus();
  });

  backBtn.addEventListener("click", () => {
    practice.hidden = true;
    home.hidden = false;
    playerName.focus();
    playerName.select();
  });
})();
