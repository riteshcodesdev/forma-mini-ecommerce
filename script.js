const products = [
  {id:1,name:"Studio Mug",price:349,category:"Lifestyle",description:"A slow morning essential.",tag:"BESTSELLER",visual:"visual-mug",bg:"#e9dfd4"},
  {id:2,name:"Daily Notes",price:229,category:"Desk",description:"A place for your next big idea.",tag:"PAPER GOODS",visual:"visual-notebook",bg:"#e9e5d8"},
  {id:3,name:"Forma Desk Lamp",price:899,category:"Desk",description:"A softer kind of focus.",tag:"DESIGN PICK",visual:"visual-lamp",bg:"#e2e8dc"},
  {id:4,name:"Refill Bottle",price:399,category:"Lifestyle",description:"Carry a little calm with you.",tag:"EVERYDAY",visual:"visual-bottle",bg:"#e4e9df"},
  {id:5,name:"Market Tote",price:499,category:"Accessories",description:"Room for all the little things.",tag:"ON THE GO",visual:"visual-tote",bg:"#eee4d8"},
  {id:6,name:"Sunday Clock",price:749,category:"Desk",description:"Take your time. Look good doing it.",tag:"TIMELESS",visual:"visual-clock",bg:"#e7e1d5"},
  {id:7,name:"Studio Headphones",price:1299,category:"Accessories",description:"Find your own frequency.",tag:"NEW ARRIVAL",visual:"visual-headphones",bg:"#e5e6dc"},
  {id:8,name:"Catch-all Tray",price:299,category:"Lifestyle",description:"A home for everyday essentials.",tag:"SMALL JOY",visual:"visual-tray",bg:"#eadfd6"}
];

const money = amount => amount.toLocaleString("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0});
const productGrid = document.getElementById("product-grid");
const cartItems = document.getElementById("cart-items");
const drawer = document.getElementById("cart-drawer");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");
let activeCategory = "All";
let toastTimer;

let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem("forma-cart") || "{}");
  if (saved && typeof saved === "object" && !Array.isArray(saved)) {
    cart = Object.fromEntries(Object.entries(saved).filter(([id,qty]) =>
      products.some(p => p.id === Number(id)) && Number.isInteger(qty) && qty > 0
    ));
  }
} catch { cart = {}; }

function renderProducts(){
  const visible = activeCategory === "All" ? products : products.filter(p => p.category === activeCategory);
  document.getElementById("product-count").textContent = `${visible.length} PRODUCTS`;
  productGrid.innerHTML = visible.map(p => `
    <article class="product-card">
      <div class="product-visual" style="background:${p.bg}">
        <span class="product-tag">${p.tag}</span>
        <div class="visual-shape ${p.visual}" aria-hidden="true"></div>
        <button class="quick-add" data-add="${p.id}" aria-label="Add ${p.name} to cart">+</button>
      </div>
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <div class="product-name-row"><span class="product-name">${p.name}</span><span class="product-price">${money(p.price)}</span></div>
        <p class="product-desc">${p.description}</p>
      </div>
    </article>`).join("");
}

function saveCart(){
  localStorage.setItem("forma-cart",JSON.stringify(cart));
  renderCart();
}
function addToCart(id){
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  showToast(`${products.find(p=>p.id===id).name} added to your bag`);
}
function changeQuantity(id,delta){
  cart[id] = (cart[id] || 0) + delta;
  if(cart[id] <= 0) delete cart[id];
  saveCart();
}
function removeItem(id){
  delete cart[id];
  saveCart();
  showToast("Item removed from your bag");
}
function getTotals(){
  const subtotal = Object.entries(cart).reduce((sum,[id,qty])=>{
    const product = products.find(p=>p.id===Number(id));
    return sum + (product ? product.price * qty : 0);
  },0);
  const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;
  return {subtotal,delivery,total:subtotal+delivery};
}
function renderCart(){
  const entries = Object.entries(cart);
  const count = entries.reduce((sum,[,qty])=>sum+qty,0);
  document.getElementById("header-cart-count").textContent = count;
  document.getElementById("drawer-item-count").textContent = `(${count})`;
  if(entries.length === 0){
    cartItems.innerHTML = `<div class="empty-cart"><b>Your bag is taking a nap.</b>Find something lovely to bring home.</div>`;
  } else {
    cartItems.innerHTML = entries.map(([id,qty])=>{
      const p = products.find(item=>item.id===Number(id));
      return `<div class="cart-line">
        <div class="cart-thumb" style="background:${p.bg}"><div class="visual-shape ${p.visual}"></div></div>
        <div class="cart-line-info"><strong>${p.name}</strong><small>${money(p.price)} · ${p.category}</small>
          <div class="quantity-control">
            <button data-qty="${p.id}" data-delta="-1" aria-label="Decrease ${p.name} quantity">−</button>
            <span>${qty}</span>
            <button data-qty="${p.id}" data-delta="1" aria-label="Increase ${p.name} quantity">+</button>
          </div>
          <button class="remove-item" data-remove="${p.id}">Remove</button>
        </div>
        <span class="line-price">${money(p.price*qty)}</span>
      </div>`;
    }).join("");
  }
  const totals = getTotals();
  document.getElementById("cart-subtotal").textContent = money(totals.subtotal);
  document.getElementById("cart-delivery").textContent = totals.delivery ? money(totals.delivery) : "FREE";
  document.getElementById("cart-total").textContent = money(totals.total);
  const hint = document.getElementById("delivery-hint");
  hint.textContent = totals.subtotal === 0 ? "Free delivery on orders above ₹500." :
    totals.subtotal >= 500 ? "Lovely! Your order qualifies for free delivery." :
    `Add ${money(500-totals.subtotal)} more for free delivery.`;
  document.getElementById("checkout-button").disabled = count === 0;
  document.getElementById("checkout-button").style.opacity = count === 0 ? ".45" : "1";
}
function openCart(){
  drawer.classList.add("open");overlay.classList.add("show");
  drawer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
}
function closeCart(){
  drawer.classList.remove("open");overlay.classList.remove("show");
  drawer.setAttribute("aria-hidden","true");document.body.style.overflow="";
}
function showToast(message){
  toast.textContent=message;toast.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2200);
}
function openCheckout(){
  const entries=Object.entries(cart);
  if(!entries.length)return;
  const totals=getTotals();
  document.getElementById("order-summary").innerHTML=entries.map(([id,qty])=>{
    const p=products.find(item=>item.id===Number(id));
    return `<div class="summary-line"><span>${p.name} × ${qty}</span><strong>${money(p.price*qty)}</strong></div>`;
  }).join("")+`<div class="summary-line"><span>Delivery</span><strong>${totals.delivery ? money(totals.delivery) : "FREE"}</strong></div>`;
  document.getElementById("modal-total").textContent=money(totals.total);
  closeCart();
  document.getElementById("checkout-modal").showModal();
}

productGrid.addEventListener("click",e=>{
  const button=e.target.closest("[data-add]");
  if(button)addToCart(Number(button.dataset.add));
});
document.getElementById("filters").addEventListener("click",e=>{
  const button=e.target.closest("[data-category]");
  if(!button)return;
  activeCategory=button.dataset.category;
  document.querySelectorAll(".filter-btn").forEach(b=>b.classList.toggle("active",b===button));
  renderProducts();
});
cartItems.addEventListener("click",e=>{
  const qty=e.target.closest("[data-qty]");
  const remove=e.target.closest("[data-remove]");
  if(qty)changeQuantity(Number(qty.dataset.qty),Number(qty.dataset.delta));
  if(remove)removeItem(Number(remove.dataset.remove));
});
document.getElementById("cart-trigger").addEventListener("click",openCart);
document.getElementById("close-cart").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);
document.getElementById("checkout-button").addEventListener("click",openCheckout);
document.getElementById("close-modal").addEventListener("click",()=>document.getElementById("checkout-modal").close());
document.getElementById("finish-demo").addEventListener("click",()=>{
  document.getElementById("checkout-modal").close();
  cart={};saveCart();showToast("Thanks for trying the Forma demo!");
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCart();});

renderProducts();
renderCart();
