
const itemForm = document.getElementById("itemForm");
const itemName = document.getElementById("itemName");
const itemQuantity = document.getElementById("itemQuantity");
const itemPrice = document.getElementById("itemPrice");
const itemCategory = document.getElementById("itemCategory");
const shoppingList = document.getElementById("shoppingList");
const emptyState = document.getElementById("emptyState");

let items = JSON.parse(localStorage.getItem("shopItems")) || [];
let budget = Number(localStorage.getItem("shopBudget")) || 0;
let currentFilter = "all";
let editingId = null;

// Save data in the browser
function saveData() {
  localStorage.setItem("shopItems", JSON.stringify(items));
  localStorage.setItem("shopBudget", budget);
}

// Format prices
function formatMoney(amount) {
  return "₹" + amount.toFixed(2);
}

// Add or update an item
itemForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = itemName.value.trim();
  const quantity = Number(itemQuantity.value);
  const price = Number(itemPrice.value) || 0;
  const category = itemCategory.value;

  if (!name || quantity < 1 || price < 0) {
    alert("Please enter valid shopping details!");
    return;
  }

  if (editingId !== null) {
    const item = items.find(item => item.id === editingId);

    if (item) {
      item.name = name;
      item.quantity = quantity;
      item.price = price;
      item.category = category;
    }

    editingId = null;
    document.querySelector(".add-button").textContent = "+ Add to my list";

  } else {
    items.push({
      id: Date.now(),
      name,
      quantity,
      price,
      category,
      bought: false
    });
  }

  saveData();
  itemForm.reset();
  itemQuantity.value = 1;
  renderItems();
});

// Display shopping items
function renderItems() {
  shoppingList.innerHTML = "";

  const filteredItems = items.filter(item => {
    if (currentFilter === "pending") return !item.bought;
    if (currentFilter === "bought") return item.bought;
    return true;
  });

  emptyState.style.display = filteredItems.length ? "none" : "block";

  filteredItems.forEach(item => {
    const row = document.createElement("div");
    row.className = "item" + (item.bought ? " completed" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "item-checkbox";
    checkbox.checked = item.bought;
    checkbox.setAttribute("aria-label", "Mark " + item.name + " as purchased");

    checkbox.addEventListener("change", () => {
      toggleBought(item.id);
    });

    const info = document.createElement("div");
    info.className = "item-info";

    const name = document.createElement("div");
    name.className = "item-name";
    name.textContent = item.name;

    const details = document.createElement("div");
    details.className = "item-details";
    details.textContent =
      item.category + " · Qty: " + item.quantity;

    info.append(name, details);

    const price = document.createElement("div");
    price.className = "item-price";
    price.textContent = formatMoney(item.price * item.quantity);

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const editButton = document.createElement("button");
    editButton.className = "icon-button";
    editButton.textContent = "✏️";
    editButton.setAttribute("aria-label", "Edit " + item.name);
    editButton.addEventListener("click", () => editItem(item.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "icon-button";
    deleteButton.textContent = "🗑️";
    deleteButton.setAttribute("aria-label", "Delete " + item.name);
    deleteButton.addEventListener("click", () => deleteItem(item.id));

    actions.append(editButton, deleteButton);
    row.append(checkbox, info, price, actions);
    shoppingList.appendChild(row);
  });

  updateStats();
}

// Mark item as purchased
function toggleBought(id) {
  const item = items.find(item => item.id === id);
  if (!item) return;

  item.bought = !item.bought;
  saveData();
  renderItems();
}

// Edit an item
function editItem(id) {
  const item = items.find(item => item.id === id);
  if (!item) return;

  itemName.value = item.name;
  itemQuantity.value = item.quantity;
  itemPrice.value = item.price;
  itemCategory.value = item.category;

  editingId = id;
  document.querySelector(".add-button").textContent = "Save changes ♡";

  itemForm.scrollIntoView({ behavior: "smooth", block: "center" });
  itemName.focus();
}

// Delete an item
function deleteItem(id) {
  if (!confirm("Are you sure you want to remove this item?")) return;

  items = items.filter(item => item.id !== id);

  if (editingId === id) {
    editingId = null;
    itemForm.reset();
    itemQuantity.value = 1;
    document.querySelector(".add-button").textContent = "+ Add to my list";
  }

  saveData();
  renderItems();
}

// Filter buttons
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    document.querySelectorAll(".filter").forEach(btn => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
    renderItems();
  });
});

// Update statistics and budget
function updateStats() {
  const total = items.length;
  const bought = items.filter(item => item.bought).length;

  const totalCost = items.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  const remaining = budget - totalCost;
  const percentage = budget > 0 ? (totalCost / budget) * 100 : 0;

  document.getElementById("totalItems").textContent = total;
  document.getElementById("boughtItems").textContent = bought;
  document.getElementById("totalCost").textContent = formatMoney(totalCost);

  document.getElementById("progressText").textContent =
    bought + " of " + total + " items picked up";

  document.getElementById("budgetSpent").textContent =
    formatMoney(totalCost);

  document.getElementById("budgetLeft").textContent =
    formatMoney(remaining);

  const progress = document.getElementById("budgetProgress");
  progress.style.width = Math.min(percentage, 100) + "%";
  progress.classList.toggle("over", percentage > 100);

  const message = document.getElementById("budgetMessage");

  if (budget === 0) {
    message.textContent = "Set a budget to start your money magic! 🌷";
  } else if (totalCost > budget) {
    message.textContent = "Oops! You've crossed your budget. 💗";
  } else if (totalCost >= budget * 0.8) {
    message.textContent = "Almost at your budget limit! 🌸";
  } else {
    message.textContent = "You're doing amazing! Keep it up. 🍓";
  }
}

// Budget input
const budgetInput = document.getElementById("budgetInput");

budgetInput.value = budget || "";

budgetInput.addEventListener("input", () => {
  budget = Math.max(0, Number(budgetInput.value) || 0);
  saveData();
  updateStats();
});

// Clear purchased items
document.getElementById("clearBought").addEventListener("click", () => {
  if (!items.some(item => item.bought)) {
    alert("You don't have any picked items yet!");
    return;
  }

  if (!confirm("Remove all purchased items from your list?")) return;

  items = items.filter(item => !item.bought);
  saveData();
  renderItems();
});

// Initial loading
renderItems();
