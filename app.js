const state = {
    currentUnit: "recife",
    userLoggedIn: false,
    products: [
        { id: 1, name: "Tapioca de Carne de Sol", price: 18.50, availableIn: ["recife", "curitiba"] },
        { id: 2, name: "Cuscuz Nordestino Completo", price: 14.00, availableIn: ["recife"] },
        { id: 3, name: "Suco de Seriguela Gelado", price: 8.00, availableIn: ["recife", "curitiba"] },
        { id: 4, name: "Bolo de Rolo (Fatia)", price: 12.00, availableIn: ["recife", "curitiba"] }
    ],
    cart: []
};

// Inicialização da interface
document.addEventListener("DOMContentLoaded", () => {
    renderMenu();
    checkLGPDPermissions();
    updateCartDisplay();
});

function renderMenu() {
    const grid = document.getElementById("menuGrid");
    grid.innerHTML = "";
    
    state.products.forEach(prod => {
        const isAvailable = prod.availableIn.includes(state.currentUnit);
        const card = document.createElement("div");
        card.className = `product-card ${isAvailable ? '' : 'unavailable'}`;
        
        card.innerHTML = `
            <div>
                <h3>${prod.name}</h3>
                <p>R$ ${prod.price.toFixed(2)}</p>
                ${!isAvailable ? '<small style="color:red; font-weight:bold;">Indisponível nesta unidade</small>' : ''}
            </div>
            <button class="btn-add" ${!isAvailable ? 'disabled' : ''} onclick="addToCart(${prod.id})">
                ${isAvailable ? '+' : '🚫'}
            </button>
        `;
        grid.appendChild(card);
    });
}

function changeUnit() {
    state.currentUnit = document.getElementById("unitSelect").value;
    renderMenu();
    state.cart = [];
    updateCartDisplay();
}

function addToCart(id) {
    const item = state.products.find(p => p.id === id);
    if (item) {
        state.cart.push(item);
        updateCartDisplay();
    }
}

function updateCartDisplay() {
    const container = document.getElementById("cartItems");
    container.innerHTML = "";
    
    if (state.cart.length === 0) {
        container.innerHTML = '<p class="empty-msg">Nenhum prato selecionado ainda.</p>';
        document.getElementById("subtotalVal").innerText = "R$ 0,00";
        document.getElementById("totalVal").innerText = "R$ 0,00";
        return;
    }
    
    let subtotal = 0;
    state.cart.forEach((item, index) => {
        subtotal += item.price;
        const div = document.createElement("div");
        div.className = "cart-item-row";
        div.innerHTML = `
            <span>${item.name}</span>
            <div class="cart-item-actions">
                <span>R$ ${item.price.toFixed(2)}</span>
                <button class="btn-remove-item" onclick="removeFromCart(${index})" title="Remover prato">×</button>
            </div>
        `;
        container.appendChild(div);
    });
    
    let total = subtotal;
    if (document.getElementById("usePoints").checked && total > 5) {
        total -= 5.00;
    }
    
    document.getElementById("subtotalVal").innerText = `R$ ${subtotal.toFixed(2)}`;
    document.getElementById("totalVal").innerText = `R$ ${total.toFixed(2)}`;
}

function removeFromCart(index) {
    state.cart.splice(index, 1);
    updateCartDisplay();
}

function processCheckout() {
    if (state.cart.length === 0) {
        alert("Adicione itens ao seu bornal antes de finalizar.");
        return;
    }
    
    if (!state.userLoggedIn) {
        alert("Identifique-se no painel lateral antes de concluir o seu pedido.");
        
        const loginBox = document.getElementById("loginBox");
        loginBox.style.border = "2px solid var(--accent-sun)";
        setTimeout(() => loginBox.style.border = "2px solid var(--border-cordel)", 2000);
        return;
    }
    
    const overlay = document.getElementById("paymentModal");
    const spinner = document.getElementById("modalSpinner");
    const title = document.getElementById("modalTitle");
    const body = document.getElementById("modalBody");
    const closeBtn = document.getElementById("modalCloseBtn");
    
    overlay.classList.add("active");
    spinner.classList.remove("hidden");
    closeBtn.classList.add("hidden");
    title.innerText = "Processando Pagamento...";
    body.innerText = "Conectando ao gateway seguro externo para processamento de fundos corporativos...";

    setTimeout(() => {
        let totalVal = parseFloat(document.getElementById("totalVal").innerText.replace("R$ ", ""));
        
        if (totalVal === 14.00) {
            spinner.classList.add("hidden");
            title.innerText = "Transação Recusada";
            body.innerText = "O gateway de pagamento retornou erro: Saldo insuficiente ou cartão bloqueado. Tente novamente.";
            closeBtn.classList.remove("hidden");
        } else {
            spinner.classList.add("hidden");
            title.innerText = "🎉 Pedido Confirmado!";
            body.innerText = "Seu pagamento foi aprovado com sucesso pela operadora externa. Seu pedido foi enviado para o monitor da cozinha.";
            closeBtn.classList.remove("hidden");
            
            state.cart = [];
            document.getElementById("usePoints").checked = false;
            updateCartDisplay();
        }
    }, 2500);
}

function closeModal() {
    document.getElementById("paymentModal").classList.remove("active");
}

function acceptCookies() {
    localStorage.setItem("lgpd_consent", "approved");
    const banner = document.getElementById("lgpdBanner");
    if (banner) banner.classList.add("hidden");
}

function rejectCookies() {
    localStorage.setItem("lgpd_consent", "rejected");
    const banner = document.getElementById("lgpdBanner");
    if (banner) banner.classList.add("hidden");
}

function checkLGPDPermissions() {
    const banner = document.getElementById("lgpdBanner");
    if (localStorage.getItem("lgpd_consent") && banner) {
        banner.classList.add("hidden");
    }
}

function handleLogin(event) {
    event.preventDefault();
    
    const emailInput = document.getElementById("loginEmail").value.trim();
    const lgpdCheck = document.getElementById("lgpdRegisterConsent").checked;
    const lblLgpdCheck = document.getElementById("lblLgpdCheck");
    
    if (!emailInput.includes("@")) {
        alert("Por favor, insira um e-mail válido");
        return;
    }
    
    if (!lgpdCheck) {
        lblLgpdCheck.classList.add("flash-error");
        setTimeout(() => lblLgpdCheck.classList.remove("flash-error"), 1500);
        return;
    }
    
    const userName = emailInput.split("@")[0];
    document.getElementById("userNamePanel").innerText = userName;
    
    state.userLoggedIn = true; 
    
    document.getElementById("loginBox").classList.add("hidden");
    document.getElementById("profileBox").classList.remove("hidden");
}

function handleAnonimization() {
    if (confirm("Tem certeza de que deseja excluir sua conta? Seus dados pessoais serão completamente anonimizados no banco de dados em conformidade com a LGPD.")) {
        alert("Conta excluída com sucesso. Seus registros foram anonimizados.");
        // Reseta o estado para deslogado
        document.getElementById("loginEmail").value = "";
        document.getElementById("lgpdRegisterConsent").checked = false;
        document.getElementById("profileBox").classList.add("hidden");
        document.getElementById("loginBox").classList.remove("hidden");
    }
}