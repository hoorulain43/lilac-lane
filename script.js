const dialog = document.querySelector("#basket-dialog");
const lines = document.querySelector("#basket-items");
const checkoutButton = document.querySelector("#checkout-button");
const message = document.querySelector("#basket-message");
let messageTimer;

function showBasketMessage(text) {
  clearTimeout(messageTimer);
  message.textContent = text;

  messageTimer = setTimeout(() => {
    message.textContent = "";
  }, 2500);
}
const basket = new Map();
let reviewingOrder = false;

const pounds = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP"
});

function renderBasket() {
  lines.replaceChildren();
  let count = 0;
  let totalPence = 0;

  for (const [id, item] of basket) {
    count += item.quantity;
    totalPence += item.pricePence * item.quantity;

    const row = document.createElement("li");
    const description = document.createElement("span");
    description.textContent =
      `${item.name} × ${item.quantity} · ` +
      pounds.format(item.pricePence * item.quantity / 100);
    row.append(description);

    if (!reviewingOrder) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove one";
      remove.setAttribute("aria-label", `Remove one ${item.name}`);
      remove.addEventListener("click", () => {
        item.quantity -= 1;
        if (item.quantity === 0) basket.delete(id);
        renderBasket();
      });
      row.append(remove);
    }

    lines.append(row);
  }

  document.querySelector("#basket-count").textContent = count;
  document.querySelector("#basket-total").textContent = count
    ? `Total: ${pounds.format(totalPence / 100)}`
    : "Your basket is empty.";
  document.querySelector("#basket-title").textContent =
    reviewingOrder ? "Checkout" : "Your basket";
  document.querySelector("#checkout-note").hidden = !reviewingOrder;
  checkoutButton.disabled = count === 0;
  checkoutButton.textContent =
    reviewingOrder ? "Confirm order" : "Continue to checkout";
}

document.querySelectorAll("[data-add]").forEach(button => {
  button.addEventListener("click", () => {
    const card = button.closest(".product");
    const name = card.querySelector("h3").textContent.trim();
    const price = card.querySelector(".price").textContent.match(/£\s*(\d+(?:\.\d{2})?)/);
    if (!price) {
      showBasketMessage(`A price is unavailable for ${name}.`);
      return;
    }

    const id = button.dataset.add;
    const item = basket.get(id) ?? {
      name,
      pricePence: Math.round(Number(price[1]) * 100),
      quantity: 0
    };

    item.quantity += 1;
    basket.set(id, item);
    renderBasket();
    showBasketMessage(`${name} added to your basket.`);
  });
});

document.querySelector("#open-basket").addEventListener("click", () => {
  reviewingOrder = false;
  renderBasket();
  dialog.showModal();
});

document.querySelector("#close-basket").addEventListener("click", () => {
  dialog.close();
});

checkoutButton.addEventListener("click", () => {
  if (!reviewingOrder) {
    reviewingOrder = true;
    renderBasket();
    return;
  }
  const cardError = document.querySelector("#card-error");

  if (!document.querySelector("#card-number").value) {
    cardError.textContent = "Select “Fill test card” to continue.";
    cardError.hidden = false;
    document.querySelector("#fill-in-card-details").focus();
    return;
  }

  cardError.hidden = true;
  document.querySelectorAll("#checkout-note input").forEach(input => {
    input.value = "";
  });
  basket.clear();
  reviewingOrder = false;
  renderBasket();
  dialog.close();
  showBasketMessage("Order confirmed.");
});

renderBasket();
document.querySelector("#fill-in-card-details").addEventListener("click", () => {
  document.querySelector("#card-name").value = "Lilac Lane Tester";
  document.querySelector("#card-number").value = "0000 0000 0000 0000";
  document.querySelector("#card-expiry").value = "12/30";
  document.querySelector("#card-code").value = "000";
  document.querySelector("#card-error").hidden = true;
});