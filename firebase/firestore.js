import {
    db,
    serverTimestamp,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    onSnapshot,
    doc,
    query,
    orderBy,
    beastToast
} from "./main.js";

// DOM Elements
const el = (id) => document.getElementById(id);
const ui = {
    btn: el("addProduct"),
    col: el("collection"),
    doc: el("document"),
    price: el("field"),
    desc: el("value"),
    img: el("imageLink"),
    list: el("productList"),
    count: el("itemCount"),
    grid: el("shopGrid")
};

let currentEditId = null;
let unsubscribe = null;

// --- 1. CORE ACTIONS ---
const getFormData = () => ({
    productName: ui.doc.value,
    price: ui.price.value,
    description: ui.desc.value,
    imgUrl: ui.img.value || "https://via.placeholder.com/300x200?text=No+Image",
    lastUpdated: serverTimestamp()
});

const resetForm = () => {
    [ui.doc, ui.price, ui.desc, ui.img].forEach(i => i && (i.value = ""));
    currentEditId = null;

    if (ui.btn) {
        ui.btn.innerHTML = `<i data-lucide="plus-circle" class="w-5 h-5"></i> Deploy Document`;
    }

    lucide.createIcons();
};

ui.btn?.addEventListener("click", async () => {

    const colName = ui.col.value.trim() || "products";

    if (!colName || !ui.doc.value || !ui.price.value) {
        setTimeout(() => beastToast("All fields required", "error"), 1000);
        return;
    }

    try {

        ui.btn.disabled = true;
        const data = getFormData();

        if (currentEditId) {

            await updateDoc(doc(db, colName, currentEditId), data);
            setTimeout(() => beastToast("Product Updated", "success"), 1000);

        } else {

            await addDoc(collection(db, colName), {
                ...data,
                createdAt: serverTimestamp()
            });

            setTimeout(() => beastToast("Product Added", "success"), 1000);

        }

        resetForm();

    } catch (e) {

        console.error(e);
        setTimeout(() => beastToast("Operation Failed", "error"), 1000);

    } finally {

        ui.btn.disabled = false;
        lucide.createIcons();
    }
});

// --- 2. RENDERERS ---
function renderStoreCard(id, data) {

    const { productName, price, imgUrl } = data;

    const sName = productName.replace(/'/g, "\\'");
    const sImg = imgUrl.replace(/'/g, "\\'");

    if (ui.grid) {

        ui.grid.innerHTML += `
        <div class="group relative bg-[#050b18] rounded-[2rem] p-4 transition-all duration-500 hover:bg-[#070e1e] border border-white/5 hover:border-white/10 overflow-hidden">
    
    <div class="relative aspect-square overflow-hidden rounded-[1.5rem] bg-[#020617]">
        <div class="absolute inset-0 bg-gradient-to-t from-[#020617]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10"></div>
        
        <img src="${imgUrl}"
            class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            alt="${productName}">

        <div class="absolute top-3 left-3 z-20">
            <span class="px-3 py-1 bg-white/5 backdrop-blur-md border border-white/10 rounded-full text-[9px] font-bold text-slate-400 tracking-widest uppercase">
                Series 2.0
            </span>
        </div>
    </div>

    <div class="mt-5 px-1">
        
        <div class="flex justify-between items-start mb-1">
            <h3 class="text-lg font-semibold text-white tracking-tight">
                ${productName}
            </h3>
            <span class="text-lg font-bold text-cyan-400">
                $${price}
            </span>
        </div>
        
        <p class="text-[11px] text-slate-500 font-medium tracking-wide">
            High-fidelity hardware for creators.
        </p>

        <button
            onclick="addToCart('${id}', '${sName}', '${price}', '${sImg}')"
            class="w-full mt-5 h-12 bg-white text-slate-950 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 hover:bg-cyan-400 active:scale-[0.98]">
            
            <i class="fa-solid fa-plus text-[10px]"></i>
            <span class="text-xs font-bold uppercase tracking-wider">Add to Bag</span>
        </button>
    </div>
</div>`;
    }
}

function renderListItem(id, data, colName) {

    const { productName, price, imgUrl } = data;

    const li = document.createElement("li");

    li.className = "p-4 flex items-center justify-between hover:bg-white/5 transition-all border-b border-white/5";

    li.innerHTML = `
        <div class="flex items-center gap-4">
            <img src="${imgUrl}" class="w-12 h-12 rounded-lg object-cover border border-white/10">
            <div class="flex flex-col">
                <span class="font-bold text-slate-200">${productName}</span>
                <span class="text-xs text-indigo-400 font-medium">$${price}</span>
            </div>
        </div>

        <div class="flex gap-2">
            <button onclick="prepareEdit('${id}', '${productName.replace(/'/g, "\\'")}', '${price}', '${(data.description || "").replace(/'/g, "\\'")}', '${imgUrl}')" class="p-2 text-indigo-400 hover:bg-indigo-500/10 rounded-lg">
                <i data-lucide="edit-2" class="w-4 h-4"></i>
            </button>

            <button onclick="deleteItem('${colName}', '${id}')" class="p-2 text-red-400 hover:bg-red-500/10 rounded-lg">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
        </div>
    `;

    ui.list.appendChild(li);
}

// --- 3. DATA FETCHING ---
window.loadProducts = async () => {

    if (!ui.grid) return;

    try {

        const q = query(collection(db, "products"), orderBy("lastUpdated", "desc"));
        const snap = await getDocs(q);

        ui.grid.innerHTML = snap.empty
            ? `<p class="col-span-full text-center py-10 text-slate-500">Inventory Empty</p>`
            : "";

        snap.forEach(d => renderStoreCard(d.id, d.data()));

    } catch (e) {

        console.error(e);
        setTimeout(() => beastToast("Failed to load products", "error"), 1000);

    }
};

window.deleteItem = async (c, id) => {

    try {

        await deleteDoc(doc(db, c, id));
        setTimeout(() => beastToast("Product Deleted", "success"), 1000);

    } catch (e) {

        console.error(e);
        setTimeout(() => beastToast("Delete Failed", "error"), 1000);

    }
};

window.prepareEdit = (id, n, p, d, img) => {

    currentEditId = id;

    ui.doc.value = n;
    ui.price.value = p;
    ui.desc.value = d;
    ui.img.value = img;

    ui.btn.innerHTML = `<i data-lucide="save" class="w-5 h-5"></i> Update Product`;

    window.scrollTo({ top: 0, behavior: "smooth" });

    setTimeout(() => beastToast("Editing Product", "info"), 1000);

    lucide.createIcons();
};

function startListening(col) {

    if (!ui.list) return;

    unsubscribe?.();

    unsubscribe = onSnapshot(
        query(collection(db, col), orderBy("lastUpdated", "desc")),
        (snap) => {

            ui.list.innerHTML = "";

            if (ui.count) ui.count.innerText = `${snap.size} Items`;

            if (snap.empty) {
                ui.list.innerHTML = `<p class="text-center py-10 text-slate-500 text-xs uppercase tracking-widest">No Assets Found</p>`;
            }

            snap.forEach(d => renderListItem(d.id, d.data(), col));

            lucide.createIcons();
        }
    );
}

// Initialization
document.addEventListener("DOMContentLoaded", () => {

    if (ui.grid) window.loadProducts();

    const defaultCol = ui.col?.value || "products";
    startListening(defaultCol);

    if (window.lucide) lucide.createIcons();
});

if (ui.col) {
    ui.col.addEventListener("blur", () => ui.col.value && startListening(ui.col.value));
}

// --- 4. CART SYSTEM ---
let cart = [];

window.addToCart = (id, name, price, img) => {

    const item = {
        id,
        name,
        price: parseFloat(price) || 0,
        img
    };

    cart.push(item);

    updateCartUI();

    setTimeout(() => beastToast(`${name} added to cart`, "success"), 10);
};

window.removeFromCart = (index) => {

    const removed = cart[index];

    cart.splice(index, 1);

    updateCartUI();
    setTimeout(() => beastToast(`${removed.name} removed`, "error"), 1);
};

function updateCartUI() {

    const cartList = document.getElementById("cartItems");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");

    if (cartCount) cartCount.innerText = cart.length;

    if (cartList) {

        cartList.innerHTML = cart.length === 0
            ? `<p class="text-center py-10 text-slate-500 italic">Your box is empty</p>`
            : cart.map((item, index) => `
                <div class="flex items-center justify-between p-3 mb-2 bg-white/5 rounded-xl border border-white/10">

                    <div class="flex items-center gap-3">
                        <img src="${item.img}" class="w-10 h-10 rounded object-cover">

                        <div>
                            <h4 class="text-xs font-bold text-white">${item.name}</h4>
                            <p class="text-indigo-400 text-[10px] font-bold">$${item.price}</p>
                        </div>
                    </div>

                    <button onclick="removeFromCart(${index})" class="text-red-400 hover:text-red-300">
                        <i class="fa-solid fa-trash-can text-xs"></i>
                    </button>

                </div>
            `).join('');
    }

    if (cartTotal) {

        const total = cart.reduce((acc, curr) => acc + curr.price, 0);
        cartTotal.innerText = `$${total.toFixed(2)}`;

    }
}

const handleAdminNav = () => {
    window.location.href = "./firebase/firestore.html";
};

const adminBtn = document.getElementById("adminBtn");
const mobileAdminBtn = document.getElementById("mobileAdminBtn");
const LogoutBtn = document.getElementById("LogoutBtn");

if (adminBtn) adminBtn.onclick = handleAdminNav;
if (mobileAdminBtn) mobileAdminBtn.onclick = handleAdminNav;
if (LogoutBtn) LogoutBtn.onclick = handleLogout;