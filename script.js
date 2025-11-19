// ========================
// Ambil Produk dari Database
// ========================
async function loadProducts() {
  try {
    const response = await fetch("api/api.php?action=get_products");
    const products = await response.json();

    const container = document.getElementById("product-list");

    if (products.length === 0) {
      container.innerHTML = "<p class='text-white'>Tidak ada produk.</p>";
      return;
    }

    container.innerHTML = "";

    products.forEach((p) => {
      const card = document.createElement("div");
      card.classList.add("glass-card", "product-card");

      card.innerHTML = `
        <img src="${p.image}" class="product-img" alt="${p.title}" />

        <h5 class="fw-bold mt-2">${p.title}</h5>
        <p class="text-white-50">${p.category}</p>
        <p class="price">Rp ${p.price.toLocaleString("id-ID")}</p>

        <button class="btn btn-light w-100 rounded-pill mt-2 add-cart-btn"
            data-id="${p.id}">
            <i class="bi bi-cart-plus me-1"></i> Tambah ke Keranjang
        </button>
      `;

      container.appendChild(card);
    });

    // Tambahkan event listener ke semua tombol
    document.querySelectorAll(".add-cart-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const product = products.find((x) => x.id == btn.dataset.id);
        addToCart(product);
      });
    });
  } catch (error) {
    console.error("Gagal load produk:", error);
    document.getElementById("product-list").innerHTML =
      "<p class='text-danger'>Gagal memuat produk.</p>";
  }
}

// ========================
// Keranjang
// ========================
function loadCart() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  document.getElementById("cart-count").textContent = cart.length;
  return cart;
}

function addToCart(product) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  let existing = cart.find((item) => item.id == product.id);

  if (existing) {
    existing.qty++;
  } else {
    cart.push({
      id: product.id,
      qty: 1,
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  loadCart();
}

document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  loadCart();
});
