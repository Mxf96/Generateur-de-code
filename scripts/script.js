(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const slider = $("length"),
    result = $("result"),
    boxes = [...document.querySelectorAll("#sets input")];
  const digits = "0123456789";
  const sets = [
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    "abcdefghijklmnopqrstuvwxyz",
    digits,
    "!@#$%&*+-_=?.:,;()[]{}<>/^~|",
  ];
  const settings = {
    pin: { min: 6, max: 24, length: 12 },
    password: { min: 8, max: 64, length: 24 },
  };
  let mode = "pin",
    secret = "",
    masked = false,
    timer,
    version = 0;
  // Chaque valeur acceptée a le même nombre de représentants parmi les octets tirés.
  function draw(groups, length) {
    const pool = groups.join("");
    if (!pool || !window.crypto?.getRandomValues)
      throw Error("Génération indisponible");
    const limit = 256 - (256 % pool.length);
    const buffer = new Uint8Array(128);
    let pos = buffer.length;
    try {
      for (let attempt = 0; attempt < 512; attempt++) {
        let candidate = "";
        while (candidate.length < length) {
          if (pos === buffer.length) {
            window.crypto.getRandomValues(buffer);
            pos = 0;
          }
          const b = buffer[pos++];
          if (b < limit) candidate += pool[b % pool.length];
        }
        // Un tirage complet évite d’imposer une position fixe aux différentes catégories.
        if (
          groups.every((group) =>
            [...candidate].some((char) => group.includes(char)),
          )
        )
          return candidate;
      }
      throw Error("Réessayer");
    } finally {
      buffer.fill(0);
    }
  }
  function note(message = "") {
    $("note").textContent = message;
    $("note").hidden = !message;
  }
  function clearCopy() {
    clearTimeout(timer);
    $("copyLabel").textContent = "Copier";
    $("copy").classList.remove("ok");
  }
  function display() {
    result.replaceChildren();
    $("eyeLabel").textContent = masked ? "Afficher" : "Masquer";
    $("slash").style.display = masked ? "none" : "";
    result.className =
      mode === "password" ? "pass" : secret.length > 12 ? "long" : "";
    if (!secret) return;
    const show = masked ? "•".repeat(secret.length) : secret;
    const units = mode === "pin" ? show.match(/.{1,4}/g) : [...show];
    for (const unit of units) {
      const span = document.createElement("span");
      span.textContent = unit;
      if (mode === "pin") span.className = "block";
      else if (!masked)
        span.className = digits.includes(unit)
          ? "number"
          : sets[3].includes(unit)
            ? "symbol"
            : "";
      result.append(span);
    }
  }
  function generate() {
    version++;
    clearCopy();
    note();
    const length = Number(slider.value),
      { min, max } = settings[mode];
    settings[mode].length = length;
    $("count").value = length;
    slider.style.setProperty(
      "--at",
      (100 * (length - min)) / (max - min) + "%",
    );
    $("less").disabled = length === min;
    $("more").disabled = length === max;
    const groups =
      mode === "pin" ? [digits] : sets.filter((_, i) => boxes[i].checked);
    secret = "";
    if (!groups.length)
      note("Sélectionne au moins une catégorie de caractères.");
    else {
      try {
        secret = draw(groups, length);
      } catch {
        note(
          "Génération sécurisée indisponible. Réessaie dans un navigateur récent.",
        );
      }
    }
    $("copy").disabled = $("eye").disabled = !secret;
    $("generate").disabled = !groups.length;
    display();
  }
  function switchMode(next) {
    mode = next;
    const pin = mode === "pin",
      cfg = settings[mode];
    $("pin").setAttribute("aria-pressed", String(pin));
    $("password").setAttribute("aria-pressed", String(!pin));
    $("kind").textContent = pin ? "Code PIN" : "Mot de passe";
    $("caption").textContent = pin ? "Nombre de chiffres" : "Longueur";
    $("sets").hidden = pin;
    slider.min = $("min").textContent = cfg.min;
    slider.max = $("max").textContent = cfg.max;
    slider.value = cfg.length;
    generate();
  }
  $("pin").onclick = () => {
    if (mode !== "pin") switchMode("pin");
  };
  $("password").onclick = () => {
    if (mode !== "password") switchMode("password");
  };
  slider.oninput = generate;
  $("more").onclick = () => {
    slider.stepUp();
    generate();
  };
  $("less").onclick = () => {
    slider.stepDown();
    generate();
  };
  boxes.forEach((box) => (box.onchange = generate));
  $("generate").onclick = generate;
  $("eye").onclick = () => {
    masked = !masked;
    note();
    display();
  };
  $("copy").onclick = async () => {
    if (!secret) return;
    const id = version;
    note();
    try {
      await navigator.clipboard.writeText(secret);
      if (id !== version) return;
      clearCopy();
      $("copyLabel").textContent = "Copié !";
      $("copy").classList.add("ok");
      timer = setTimeout(clearCopy, 2200);
    } catch {
      if (id !== version) return;
      if (masked) {
        note(
          "Copie automatique indisponible. Affiche le code pour le copier manuellement.",
        );
        return;
      }
      const range = document.createRange();
      range.selectNodeContents(result);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      note(
        "Code sélectionné. Utilise Ctrl+C ou la commande « Copier » de ton appareil.",
      );
    }
  };
  window.addEventListener("pagehide", () => {
    version++;
    secret = "";
    display();
    clearCopy();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) generate();
  });
  switchMode("pin");
})();