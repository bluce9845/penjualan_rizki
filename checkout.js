let allProducts = [];

// =========================
// LOAD ALL PRODUCTS
// =========================
async function loadAllProducts() {
  try {
    const response = await fetch("api/api.php?action=get_products");
    if (!response.ok) throw new Error("Gagal mengambil produk");
    allProducts = await response.json();
    console.log("Produk berhasil dimuat:", allProducts);
  } catch (error) {
    console.error("Error:", error);
  }
}

// =========================
// DISPLAY CART
// =========================
function displayCart() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  updateCartBadge();

  if (cart.length === 0) {
    document.getElementById("empty-cart").style.display = "block";
    document.getElementById("checkout-content").style.display = "none";
    return;
  }

  document.getElementById("empty-cart").style.display = "none";
  document.getElementById("checkout-content").style.display = "grid";

  const cartHTML = cart
    .map((item) => {
      const product = allProducts.find((p) => p.id == item.id);
      if (!product) return "";

      return `
            <div class="product-item">
                <img src="${product.image}" class="product-img" alt="${
        product.title
      }">
                <div class="product-details">
                    <div class="product-title">${product.title}</div>
                    <div class="product-qty">
                        Jumlah: ${item.qty} × Rp ${formatPrice(product.price)}
                        = <strong>Rp ${formatPrice(
                          product.price * item.qty
                        )}</strong>
                    </div>
                    <a href="javascript:removeFromCart(${
                      item.id
                    })" class="remove-btn">
                        <i class="bi bi-trash me-1"></i> Hapus
                    </a>
                </div>
            </div>
        `;
    })
    .join("");

  document.getElementById("cart-items").innerHTML = cartHTML;
  updateSummary();
}

// =========================
// REMOVE ITEM
// =========================
function removeFromCart(id) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart = cart.filter((item) => item.id != id);
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
}

// =========================
// FORMAT PRICE
// =========================
function formatPrice(price) {
  return new Intl.NumberFormat("id-ID").format(price);
}

// =========================
// CART BADGE
// =========================
function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const total = cart.reduce((sum, item) => sum + (item.qty || 1), 0);

  const badge = document.getElementById("cart-count");
  if (total > 0) {
    badge.textContent = total;
    badge.style.display = "inline-block";
  } else {
    badge.style.display = "none";
  }
}

// =========================
// CALCULATE TOTAL
// =========================
function calculateTotals() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const shipping =
    parseFloat(
      document.querySelector("input[name='shipping']:checked").value
    ) || 0;

  let subtotal = 0;
  cart.forEach((item) => {
    const product = allProducts.find((p) => p.id == item.id);
    if (product) subtotal += product.price * item.qty;
  });

  const tax = Math.round(subtotal * 0.1);
  const total = subtotal + shipping + tax;

  return { subtotal, shipping, tax, total };
}

// =========================
// UPDATE SUMMARY
// =========================
function updateSummary() {
  const { subtotal, shipping, tax, total } = calculateTotals();

  document.getElementById("summary-subtotal").textContent =
    "Rp " + formatPrice(subtotal);
  document.getElementById("summary-shipping").textContent =
    "Rp " + formatPrice(shipping);
  document.getElementById("summary-tax").textContent = "Rp " + formatPrice(tax);
  document.getElementById("summary-total").textContent = formatPrice(total);
}

// Shipping change listener
document.querySelectorAll("input[name='shipping']").forEach((radio) => {
  radio.addEventListener("change", updateSummary);
});

// =========================
// LOAD FOOTER
// =========================
async function loadFooter() {
  try {
    const response = await fetch("footer.html");
    document.getElementById("site-footer").innerHTML = await response.text();
  } catch (error) {
    console.error("Footer error:", error);
  }
}

// =========================
// INIT
// =========================
Promise.all([loadAllProducts(), loadFooter()]).then(() => {
  displayCart();
});
