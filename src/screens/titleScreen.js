export function renderTitle(container, { onStart, onViewCollection, hasCollection }) {
  container.innerHTML = `
    <div class="card title-screen">
      <div class="title-emoji">🍎🧠🍩</div>
      <h1>Gut Buddies!</h1>
      <p>Pick your food, feed your gut, and see who you meet inside!</p>
      <div class="actions">
        <button class="btn" id="start-btn">Let's Play!</button>
        ${hasCollection ? `<button class="btn secondary" id="collection-btn">My Gut Buddies</button>` : ""}
      </div>
      <a class="admin-link" href="admin.html">Parent Admin: Edit Foods</a>
    </div>
  `;
  container.querySelector("#start-btn").addEventListener("click", onStart);
  const collectionBtn = container.querySelector("#collection-btn");
  if (collectionBtn) collectionBtn.addEventListener("click", onViewCollection);
}
