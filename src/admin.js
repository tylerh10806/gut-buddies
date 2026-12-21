import { renderFoodArt, SHAPE_LIST } from "./art/foodShapes.js";
import {
  getFoods,
  addFood,
  updateFood,
  deleteFood,
  resetToDefaults,
  generateFoodId,
  MIN_RECOMMENDED_FOODS,
} from "./data/foodStore.js";
import { CONFIG } from "./state/game.js";

// One round needs this many different foods (3 pages x 2 picks); with fewer the game can't
// start (main.js), so the admin says so before and after.
const NEEDED_FOODS = CONFIG.PAGES * CONFIG.PICKS_PER_PAGE;

const app = document.getElementById("admin-app");

let editingId = null; // null = form closed, "new" = adding, else food.id being edited
let pendingArt = null; // art object staged from the open form (before Save)
// What was typed when a save failed, kept (until it is saved, or the page closes) so Cancel,
// deleting a food and coming back does not lose it. key is the food's id, or "new".
let draft = null;

// Said when the browser refuses a write (its storage is full or blocked). Nothing was changed.
const SAY = {
  save: {
    full: "Could not save. This browser has no room left. Press Cancel, delete a food that has its own picture, then come back and press Save. What you typed will still be here.",
    blocked: "Could not save. This browser is not letting the page save, so the change was not kept. Leave private browsing or allow site data for this page, then try again.",
  },
  change: {
    full: "Could not make that change. This browser has no room left to save it. Nothing was changed.",
    blocked: "Could not make that change. This browser is not letting the page save, so nothing was changed. Leave private browsing or allow site data for this page, then try again.",
  },
};

// Full or blocked? A tiny write tells: it works when only room is short, and throws when the
// browser refuses the page. A quota error is "full" even if the tiny write fails too.
function whyFailed(err) {
  if (err && err.name === "QuotaExceededError") return "full";
  try {
    localStorage.setItem("gutBuddies.probe", "1");
    localStorage.removeItem("gutBuddies.probe");
    return "full";
  } catch {
    return "blocked";
  }
}

// Puts a message in an alert element. The same failure again changes the words (a count), so
// it is seen and announced again.
function say(el, message) {
  const n = el.dataset.said === message ? Number(el.dataset.times) + 1 : 1;
  el.dataset.said = message;
  el.dataset.times = n;
  el.textContent = (n > 1 ? `Tried ${n} times and it still failed. ` : "") + message;
}

function resizeImageFile(file, maxDim = 200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        const scale = Math.min(1, maxDim / Math.max(width, height));
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = () => reject(new Error("Could not read that image."));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });
}

function shapeOptionsHTML(selectedShape) {
  return SHAPE_LIST.map(
    (s) => `<option value="${s}" ${s === selectedShape ? "selected" : ""}>${s}</option>`
  ).join("");
}

// An edited food's own stored picture, kept unless a new one is chosen.
const keptPicture = (food) => !!(food && food.art && food.art.type === "image");

// Said above the resize note: which picture the preview is showing, and what happens to it.
function hintNote(food) {
  if (pendingArt && pendingArt.type === "image") return "The picture shown below is the new one. It is saved when you press Save. ";
  if (keptPicture(food)) return "The picture shown below is the current one, and it stays unless you choose a new file. ";
  return "";
}

function formHTML(food) {
  const isNew = !food;
  const d = draft && draft.key === (food ? food.id : "new") ? draft : null; // a failed save's text, put back
  const art = pendingArt || (food && food.art) || { type: "shape", shape: "roundFruit", color: "#e0523f" };
  const isImage = d ? d.tab === "image" : art.type === "image";
  const name = d ? d.name : food ? food.name : "";
  const value = d ? d.value : food ? food.value : 5;
  const fact = d ? d.fact : food ? food.fact : "";
  const shape = d ? d.shape : art.shape;
  const color = d ? d.color : art.type === "shape" ? art.color : "#e0523f";

  return `
    <div class="card admin-form-card">
      <h2>${isNew ? "Add a New Food" : "Edit Food"}</h2>
      <div class="admin-field">
        <label for="f-name">Name</label>
        <input id="f-name" type="text" value="${escapeAttr(name)}" placeholder="e.g. Mango" />
      </div>
      <div class="admin-field">
        <label for="f-value">Nutrition value (1 = junk, 10 = super healthy): <span id="f-value-out">${value}</span></label>
        <input id="f-value" type="range" min="1" max="10" value="${value}" />
      </div>
      <div class="admin-field">
        <label for="f-fact">Fun fact (shown when a child taps the food)</label>
        <textarea id="f-fact" aria-describedby="fact-hint" rows="2" placeholder="One fun nutrition fact...">${escapeHTML(fact)}</textarea>
        <p class="art-hint" id="fact-hint">Short works best: up to about 100 letters.</p>
      </div>
      <div class="admin-field">
        <span class="admin-label" id="art-label">Artwork</span>
        <div class="art-tabs" role="group" aria-labelledby="art-label">
          <button type="button" class="art-tab ${!isImage ? "active" : ""}" aria-pressed="${!isImage}" data-tab="shape">Built-in cartoon shape</button>
          <button type="button" class="art-tab ${isImage ? "active" : ""}" aria-pressed="${isImage}" data-tab="image">Upload my own picture</button>
        </div>
        <div id="art-shape-panel" class="art-panel" ${isImage ? "hidden" : ""}>
          <select id="f-shape" aria-label="Cartoon shape">${shapeOptionsHTML(shape)}</select>
          <input id="f-color" type="color" aria-label="Shape color" value="${color}" />
        </div>
        <div id="art-image-panel" class="art-panel" ${isImage ? "" : "hidden"}>
          <input id="f-image" type="file" accept="image/*" aria-label="Choose a picture" aria-describedby="art-hint" />
          <p class="art-hint" id="art-hint"><span id="art-hint-note">${hintNote(food)}</span>Picture is automatically resized to fit a square.</p>
        </div>
        <div class="art-preview" id="art-preview"></div>
      </div>
      <p class="admin-error" id="form-error" role="alert"></p>
      <div class="actions">
        <button class="btn" id="save-btn">Save</button>
        <button class="btn secondary" id="cancel-btn">Cancel</button>
      </div>
    </div>
  `;
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}
function escapeAttr(str) {
  return (str || "").replace(/"/g, "&quot;");
}

function currentFormArt() {
  const activeTab = document.querySelector(".art-tab.active")?.dataset.tab;
  if (activeTab === "image") {
    if (pendingArt && pendingArt.type === "image") return pendingArt;
    // No new picture chosen: an edit keeps the food's stored one.
    const kept = getFoods().find((f) => f.id === editingId)?.art;
    if (kept && kept.type === "image") return kept;
  }
  const shape = document.getElementById("f-shape")?.value || "roundFruit";
  const color = document.getElementById("f-color")?.value || "#e0523f";
  return { type: "shape", shape, color };
}

function updateArtPreview() {
  const preview = document.getElementById("art-preview");
  if (!preview) return;
  const art = currentFormArt();
  // Pass the id so a built-in food previews as its photo sticker while its
  // default shape and color are kept, exactly as the game will show it.
  const kept = art.type === "image" && art !== pendingArt;
  const note = document.getElementById("art-hint-note");
  if (note) note.textContent = hintNote(getFoods().find((f) => f.id === editingId));
  preview.innerHTML = renderFoodArt({ id: editingId, name: kept ? "Current picture" : "preview", art }, 90);
}

function bindFormEvents(food) {
  document.querySelectorAll(".art-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".art-tab").forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-pressed", String(t === tab));
      });
      const isImage = tab.dataset.tab === "image";
      document.getElementById("art-shape-panel").hidden = isImage;
      document.getElementById("art-image-panel").hidden = !isImage;
      updateArtPreview();
    });
  });

  const valueInput = document.getElementById("f-value");
  valueInput.addEventListener("input", () => {
    document.getElementById("f-value-out").textContent = valueInput.value;
  });

  document.getElementById("f-shape").addEventListener("change", updateArtPreview);
  document.getElementById("f-color").addEventListener("input", updateArtPreview);

  let imageError = ""; // what we said about the last bad picture: goes once a good one is in
  document.getElementById("f-image").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file);
      pendingArt = { type: "image", src: dataUrl };
      updateArtPreview();
      if (imageError && document.getElementById("form-error").textContent === imageError) complain("");
    } catch (err) {
      imageError = err.message;
      complain(imageError, "f-image");
    }
  });

  // Said next to the buttons, with the focus on the field, not in a browser alert.
  const complain = (message, fieldId) => {
    document.getElementById("form-error").textContent = message;
    const field = fieldId && document.getElementById(fieldId);
    if (field) field.focus();
  };

  // Cancel leaves a failed save's text in `draft`; a form that never failed has none to keep.
  document.getElementById("cancel-btn").addEventListener("click", () => {
    editingId = null;
    pendingArt = null;
    render();
  });

  document.getElementById("save-btn").addEventListener("click", () => {
    const name = document.getElementById("f-name").value.trim();
    const value = parseInt(document.getElementById("f-value").value, 10);
    const fact = document.getElementById("f-fact").value.trim();
    const art = currentFormArt();

    if (!name) {
      complain("Please give the food a name.", "f-name");
      return;
    }
    if (!fact) {
      complain("Please add a fun fact.", "f-fact");
      return;
    }

    // One write, so a full browser leaves nothing half saved; the form stays as typed.
    try {
      if (food) {
        updateFood(food.id, { name, value, fact, art });
      } else {
        const id = generateFoodId(name);
        addFood({ id, name, value, fact, art });
      }
    } catch (err) {
      draft = {
        key: food ? food.id : "new",
        name: document.getElementById("f-name").value,
        value: document.getElementById("f-value").value,
        fact: document.getElementById("f-fact").value,
        tab: document.querySelector(".art-tab.active")?.dataset.tab,
        shape: document.getElementById("f-shape").value,
        color: document.getElementById("f-color").value,
        art: pendingArt,
      };
      say(document.getElementById("form-error"), SAY.save[whyFailed(err)]);
      // Keep Save and the message together on a small screen.
      document.querySelector(".admin-form-card").scrollIntoView({ block: "end" });
      return;
    }
    editingId = null;
    pendingArt = null;
    if (draft && draft.key === (food ? food.id : "new")) draft = null; // saved; another food's kept text stays
    render();
  });

  updateArtPreview();
}

function foodRowHTML(food) {
  return `
    <div class="admin-row">
      <div class="admin-row-art">${renderFoodArt(food, 64)}</div>
      <div class="admin-row-info">
        <div class="admin-row-name">${escapeHTML(food.name)}</div>
        <div class="admin-row-fact">${escapeHTML(food.fact)}</div>
        <p class="admin-error admin-row-error" role="alert"></p>
      </div>
      <div class="admin-row-value" title="Nutrition value">${food.value}/10</div>
      <div class="admin-row-actions">
        <button class="btn small" data-edit="${food.id}" aria-label="Edit ${escapeAttr(escapeHTML(food.name))}">Edit</button>
        <button class="btn small danger" data-delete="${food.id}" aria-label="Delete ${escapeAttr(escapeHTML(food.name))}">Delete</button>
      </div>
    </div>
  `;
}

function render() {
  const foods = getFoods();

  if (editingId === "new") {
    app.innerHTML = `
      <div class="admin-wrap">
        ${headerHTML(foods.length)}
        ${formHTML(null)}
      </div>
    `;
    bindFormEvents(null);
    return;
  }

  if (editingId) {
    const food = foods.find((f) => f.id === editingId);
    app.innerHTML = `
      <div class="admin-wrap">
        ${headerHTML(foods.length)}
        ${formHTML(food)}
      </div>
    `;
    bindFormEvents(food);
    return;
  }

  app.innerHTML = `
    <div class="admin-wrap">
      ${headerHTML(foods.length)}
      <div class="card admin-list-card">
        <div class="admin-list-toolbar">
          <button class="btn" id="add-btn">+ Add New Food</button>
          <button class="btn secondary" id="reset-btn">Reset to Defaults</button>
        </div>
        <p class="admin-error" id="list-error" role="alert"></p>
        <div class="admin-list">
          ${foods.map(foodRowHTML).join("")}
        </div>
      </div>
    </div>
  `;

  document.getElementById("add-btn").addEventListener("click", () => {
    editingId = "new";
    pendingArt = draft && draft.key === "new" ? draft.art : null;
    render();
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (confirm("Reset all foods back to the original defaults? This deletes your edits and uploaded pictures.")) {
      try {
        resetToDefaults();
      } catch (err) {
        return say(document.getElementById("list-error"), SAY.change[whyFailed(err)]);
      }
      render();
    }
  });

  app.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      editingId = btn.dataset.edit;
      pendingArt = draft && draft.key === editingId ? draft.art : null;
      render();
    });
  });

  app.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const food = foods.find((f) => f.id === btn.dataset.delete);
      const tooFew = foods.length - 1 < NEEDED_FOODS ? ` The game needs at least ${NEEDED_FOODS} foods, so kids can't play until you add more.` : "";
      if (confirm(`Delete "${food.name}"? This can't be undone.${tooFew}`)) {
        try {
          deleteFood(btn.dataset.delete);
        } catch (err) {
          // Said in the food's own row, which is on screen because its button was just pressed.
          const row = btn.closest(".admin-row");
          say(row.querySelector(".admin-row-error"), SAY.change[whyFailed(err)]);
          row.scrollIntoView({ block: "nearest" });
          return;
        }
        if (draft && draft.key === food.id) draft = null; // its form is gone
        render();
      }
    });
  });
}

function headerHTML(count) {
  const warning =
    count < NEEDED_FOODS
      ? `<p class="admin-warning">Kids can't play yet: the game needs at least ${NEEDED_FOODS} foods (you have ${count}). Add ${NEEDED_FOODS - count} more, or reset to the defaults.</p>`
      : count < MIN_RECOMMENDED_FOODS
      ? `<p class="admin-warning">Heads up: the game works best with at least ${MIN_RECOMMENDED_FOODS} foods (you have ${count}). Pages may show fewer than 20 squares.</p>`
      : "";
  return `
    <div class="admin-header">
      <div>
        <h1>Food Admin</h1>
        <p>Edit what kids can pick from, how healthy each food is, and its fun fact.</p>
      </div>
      <a class="btn secondary" href="index.html">Back to Game</a>
    </div>
    <p class="admin-count">${count} foods in the game</p>
    ${warning}
  `;
}

render();
