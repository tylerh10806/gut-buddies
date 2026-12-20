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

const app = document.getElementById("admin-app");

let editingId = null; // null = form closed, "new" = adding, else food.id being edited
let pendingArt = null; // art object staged from the open form (before Save)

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

function formHTML(food) {
  const isNew = !food;
  const art = pendingArt || (food && food.art) || { type: "shape", shape: "roundFruit", color: "#e0523f" };
  const isImage = art.type === "image";

  return `
    <div class="card admin-form-card">
      <h2>${isNew ? "Add a New Food" : "Edit Food"}</h2>
      <div class="admin-field">
        <label for="f-name">Name</label>
        <input id="f-name" type="text" value="${food ? escapeAttr(food.name) : ""}" placeholder="e.g. Mango" />
      </div>
      <div class="admin-field">
        <label for="f-value">Nutrition value (1 = junk, 10 = super healthy): <span id="f-value-out">${food ? food.value : 5}</span></label>
        <input id="f-value" type="range" min="1" max="10" value="${food ? food.value : 5}" />
      </div>
      <div class="admin-field">
        <label for="f-fact">Tooltip fact (shown when hovering the food)</label>
        <textarea id="f-fact" rows="2" placeholder="One fun nutrition fact...">${food ? escapeHTML(food.fact) : ""}</textarea>
      </div>
      <div class="admin-field">
        <label>Artwork</label>
        <div class="art-tabs">
          <button type="button" class="art-tab ${!isImage ? "active" : ""}" data-tab="shape">Built-in cartoon shape</button>
          <button type="button" class="art-tab ${isImage ? "active" : ""}" data-tab="image">Upload my own picture</button>
        </div>
        <div id="art-shape-panel" class="art-panel" ${isImage ? "hidden" : ""}>
          <select id="f-shape">${shapeOptionsHTML(art.shape)}</select>
          <input id="f-color" type="color" value="${art.type === "shape" ? art.color : "#e0523f"}" />
        </div>
        <div id="art-image-panel" class="art-panel" ${isImage ? "" : "hidden"}>
          <input id="f-image" type="file" accept="image/*" />
          <p class="art-hint">Picture is automatically resized to fit a square.</p>
        </div>
        <div class="art-preview" id="art-preview"></div>
      </div>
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
  if (activeTab === "image" && pendingArt && pendingArt.type === "image") {
    return pendingArt;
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
  preview.innerHTML = renderFoodArt({ id: editingId, name: "preview", art }, 90);
}

function bindFormEvents(food) {
  document.querySelectorAll(".art-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".art-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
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

  document.getElementById("f-image").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file);
      pendingArt = { type: "image", src: dataUrl };
      updateArtPreview();
    } catch (err) {
      alert(err.message);
    }
  });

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
      alert("Please give the food a name.");
      return;
    }
    if (!fact) {
      alert("Please add a tooltip fact.");
      return;
    }

    if (food) {
      updateFood(food.id, { name, value, fact, art });
    } else {
      const id = generateFoodId(name);
      addFood({ id, name, value, fact, art });
    }
    editingId = null;
    pendingArt = null;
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
      </div>
      <div class="admin-row-value" title="Nutrition value">${food.value}/10</div>
      <div class="admin-row-actions">
        <button class="btn small" data-edit="${food.id}">Edit</button>
        <button class="btn small danger" data-delete="${food.id}">Delete</button>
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
        <div class="admin-list">
          ${foods.map(foodRowHTML).join("")}
        </div>
      </div>
    </div>
  `;

  document.getElementById("add-btn").addEventListener("click", () => {
    editingId = "new";
    pendingArt = null;
    render();
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (confirm("Reset all foods back to the original defaults? This deletes your edits and uploaded pictures.")) {
      resetToDefaults();
      render();
    }
  });

  app.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      editingId = btn.dataset.edit;
      pendingArt = null;
      render();
    });
  });

  app.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const food = foods.find((f) => f.id === btn.dataset.delete);
      if (confirm(`Delete "${food.name}"? This can't be undone.`)) {
        deleteFood(btn.dataset.delete);
        render();
      }
    });
  });
}

function headerHTML(count) {
  const warning =
    count < MIN_RECOMMENDED_FOODS
      ? `<p class="admin-warning">Heads up: the game works best with at least ${MIN_RECOMMENDED_FOODS} foods (you have ${count}). Pages may show fewer than 20 squares.</p>`
      : "";
  return `
    <div class="admin-header">
      <div>
        <h1>Food Admin</h1>
        <p>Edit what kids can pick from, how healthy each food is, and its tooltip fact.</p>
      </div>
      <a class="btn secondary" href="index.html">Back to Game</a>
    </div>
    <p class="admin-count">${count} foods in the game</p>
    ${warning}
  `;
}

render();
