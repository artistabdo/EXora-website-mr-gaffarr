// =====================================
// NEXORA MAIN JAVASCRIPT (Frontend Only)
// =====================================

// 🎯 بيانات الدخول (عدلها من هنا)
const LOGIN_EMAIL = "jaffarAlhadah@gmail.com";
const LOGIN_PASSWORD = "12345678@@";

// 🎯 بيانات المستخدم (تظهر في البروفايل)
const USER_DATA = {
    fullName:   "جعفر حسن عبدالله الحماده ",
    email: "jaffarAlhadah@gmail.com",
    phone: "+966505853025",
    country: "Saudi Arabia"
};

// 🎯 بيانات المحفظة
const WALLET_TOKEN_AMOUNT = 10000;
const WALLET_BUY_PRICE = 1.00;

const WALLET_PRICE_PATTERN = [
    +0.01, +0.02, +0.06,
    -0.02, -0.01, -0.04,
    +0.02, +0.07, +0.06,
    -0.09, -0.02, -0.04,
    -0.50, -0.21, +0.15,
    -0.54, +0.65, +0.74,
    -0.20, +0.22, +0.66,
    +0.52, -0.25, +0.52
];

const STEP_SECONDS = 3;
const PATTERN_LENGTH = WALLET_PRICE_PATTERN.length;

// =====================================
// GET ELEMENTS
// =====================================

const getElement = (id) => document.getElementById(id);

const menuToggle = getElement("menuToggle");
const navLinks = document.querySelector(".nav-links");
const loginBtn = getElement("loginBtn");
const logoutBtn = getElement("logoutBtn");
const dashboardLogoutBtn = getElement("dashboardLogoutBtn");
const loginOverlay = getElement("loginOverlay");
const closeLogin = getElement("closeLogin");
const loginForm = getElement("loginForm");
const tradingDashboard = getElement("tradingDashboard");

// =====================================
// MOBILE MENU
// =====================================

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
        navLinks.classList.toggle("active");
    });
}

// =====================================
// HIDE DASHBOARD ON START
// =====================================

if (tradingDashboard) {
    tradingDashboard.classList.add("hidden");
}

// =====================================
// LOGIN MODAL
// =====================================

if (loginBtn && loginOverlay) {
    loginBtn.addEventListener("click", function () {
        loginOverlay.classList.add("active");
    });
}

if (closeLogin && loginOverlay) {
    closeLogin.addEventListener("click", function () {
        loginOverlay.classList.remove("active");
    });
}

if (loginOverlay) {
    loginOverlay.addEventListener("click", function (e) {
        if (e.target === loginOverlay) {
            loginOverlay.classList.remove("active");
        }
    });
}

// =====================================
// OPEN DASHBOARD
// =====================================

function openDashboard() {
    if (!tradingDashboard) return;

    document.body.classList.add("dashboard-mode");
    tradingDashboard.classList.remove("hidden");

    if (loginOverlay) loginOverlay.classList.remove("active");
    if (loginBtn) loginBtn.style.display = "none";
    if (logoutBtn) logoutBtn.style.display = "inline-block";

    // بيانات المستخدم
    const sidebarUserName = document.getElementById("sidebarUserName");
    if (sidebarUserName) sidebarUserName.textContent = USER_DATA.fullName;

    const profileName = getElement("profileName");
    if (profileName) profileName.value = USER_DATA.fullName;

    const profileEmail = getElement("profileEmail");
    if (profileEmail) profileEmail.value = USER_DATA.email;

    const profilePhone = getElement("profilePhone");
    if (profilePhone) profilePhone.value = USER_DATA.phone;

    // الأفاتار
    const avatar = USER_DATA.fullName.charAt(0);
    const userAvatar = getElement("userAvatar");
    const sidebarAvatar = getElement("sidebarAvatar");
    if (userAvatar) userAvatar.textContent = avatar;
    if (sidebarAvatar) sidebarAvatar.textContent = avatar;

    showPage("overview");
    startWalletPriceUpdater();
}

// =====================================
// LOGIN FORM SUBMIT
// =====================================

if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = getElement("loginEmail").value.trim().toLowerCase();
        const password = getElement("loginPassword").value;

        if (email !== LOGIN_EMAIL.toLowerCase() || password !== LOGIN_PASSWORD) {
            alert("بيانات الدخول غير صحيحة");
            return;
        }

        localStorage.setItem("nexoraLoggedIn", "true");
        loginForm.reset();
        openDashboard();
    });
}

// =====================================
// LOGOUT
// =====================================

function logoutUser() {
    localStorage.removeItem("nexoraLoggedIn");

    if (tradingDashboard) tradingDashboard.classList.add("hidden");
    document.body.classList.remove("dashboard-mode");

    if (loginBtn) loginBtn.style.display = "inline-block";
    if (logoutBtn) logoutBtn.style.display = "none";

    if (loginOverlay) loginOverlay.classList.remove("active");
}

if (logoutBtn) logoutBtn.addEventListener("click", logoutUser);
if (dashboardLogoutBtn) dashboardLogoutBtn.addEventListener("click", logoutUser);

// =====================================
// SIDEBAR TOGGLE
// =====================================

const toggleSidebarBtn = getElement("toggleSidebarBtn");
const closeSidebarBtn = getElement("closeSidebarBtn");
const dashboardSidebar = getElement("dashboardSidebar");

if (toggleSidebarBtn && dashboardSidebar) {
    toggleSidebarBtn.addEventListener("click", function () {
        dashboardSidebar.classList.toggle("active");
    });
}

if (closeSidebarBtn && dashboardSidebar) {
    closeSidebarBtn.addEventListener("click", function () {
        dashboardSidebar.classList.remove("active");
    });
}

document.querySelectorAll(".sidebar-link").forEach(function (link) {
    link.addEventListener("click", function () {
        if (dashboardSidebar) dashboardSidebar.classList.remove("active");
    });
});

// =====================================
// DASHBOARD NAVIGATION
// =====================================

const sidebarItems = document.querySelectorAll(".sidebar-link");

function showPage(pageName) {
    const pages = document.querySelectorAll(".dashboard-page");

    pages.forEach(function (page) {
        page.classList.remove("active");
        page.classList.add("hidden");
    });

    const selectedPage = document.getElementById(pageName);

    if (selectedPage) {
        selectedPage.classList.remove("hidden");
        selectedPage.classList.add("active");
    } else {
        console.error("NEXORA Page Not Found:", pageName);
        return;
    }

    localStorage.setItem("nexoraCurrentPage", pageName);

    document.querySelectorAll(".sidebar-link").forEach(function (item) {
        item.classList.remove("active");
        if (item.dataset.page === pageName) item.classList.add("active");
    });

    if (pageName === "trading") {
        setTimeout(function () {
            loadGoldChart();
        }, 100);
    }
}

sidebarItems.forEach(function (item) {
    item.addEventListener("click", function (e) {
        e.preventDefault();
        const pageName = this.dataset.page;
        if (pageName) showPage(pageName);
    });
});

document.querySelectorAll(".dashboard-actions button[data-page]").forEach(function (button) {
    button.addEventListener("click", function () {
        const pageName = this.dataset.page;
        if (pageName) showPage(pageName);
    });
});

const topbarDepositBtn = document.querySelector(".deposit-btn[data-page]");
if (topbarDepositBtn) {
    topbarDepositBtn.addEventListener("click", function () {
        const pageName = this.dataset.page;
        if (pageName) showPage(pageName);
    });
}

// =====================================
// GOLD CHART
// =====================================

let goldChartLoaded = false;

function loadGoldChart() {
    const chartElement = getElement("tradingview_gold");
    if (!chartElement) return;
    if (typeof TradingView === "undefined") return;
    if (goldChartLoaded) return;

    goldChartLoaded = true;

    new TradingView.widget({
        autosize: true,
        symbol: "OANDA:XAUUSD",
        interval: "60",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "ar",
        toolbar_bg: "#111d2d",
        enable_publishing: false,
        allow_symbol_change: true,
        container_id: "tradingview_gold"
    });
}

// =====================================
// PRESALE DETAILS
// =====================================

const presaleTokens = {
    nexora: {
        name: "Nexora Token",
        symbol: "NEX",
        price: 0.025,
        target: 500000,
        raised: 325000,
        description: "منظومة رقمية من الجيل الجديد.",
        features: ["معاملات فورية بدون رسوم", "شبكة بلوكتشين خاصة", "برنامج مكافآت", "تكامل مع المحافظ"],
        history: [
            { date: "2026-01-01", price: 0.005 },
            { date: "2026-06-01", price: 0.025 }
        ]
    },
    alpha: {
        name: "Alpha Coin",
        symbol: "ALPHA",
        price: 0.045,
        target: 750000,
        raised: 510000,
        description: "نبني مستقبل الويب 3.",
        features: ["دعم كامل لتطبيقات Web3", "عقود ذكية", "حوكمة لامركزية", "شراكات رائدة"],
        history: [
            { date: "2026-01-01", price: 0.010 },
            { date: "2026-06-01", price: 0.045 }
        ]
    }
};

function showPresaleDetails(tokenKey) {
    const token = presaleTokens[tokenKey];
    if (!token) return;

    const content = getElement("presaleDetailsContent");
    if (!content) return;

    const progress = Math.min(100, Math.round((token.raised / token.target) * 100));

    content.innerHTML = `
        <div class="dashboard-heading">
            <div><h1>${token.name}</h1><p>${token.symbol}</p></div>
        </div>

        <div class="balance-grid">
            <div class="balance-card"><span>السعر الحالي</span><h2>$${token.price}</h2><p>لكل ${token.symbol}</p></div>
            <div class="balance-card"><span>الهدف</span><h2>$${token.target.toLocaleString()}</h2><p>إجمالي المطلوب</p></div>
            <div class="balance-card"><span>تم جمعه</span><h2 class="positive">$${token.raised.toLocaleString()}</h2><p>${progress}% من الهدف</p></div>
        </div>

        <div class="dashboard-box">
            <h2>عن العملة</h2>
            <p style="color: #d5dbe6; line-height: 1.9; font-size: 14px;">${token.description}</p>
        </div>

        <div class="dashboard-box">
            <h2>المميزات</h2>
            <ul style="color: #d5dbe6; line-height: 2; padding-right: 20px;">
                ${token.features.map(f => `<li>${f}</li>`).join("")}
            </ul>
        </div>
    `;

    showPage("presaleDetails");
}

document.querySelectorAll(".presale-btn[data-token]").forEach(function (button) {
    button.addEventListener("click", function () {
        const tokenKey = this.dataset.token;
        if (tokenKey) showPresaleDetails(tokenKey);
    });
});

const backToPresale = getElement("backToPresale");
if (backToPresale) {
    backToPresale.addEventListener("click", function () {
        showPage("dashboardPresale");
    });
}

// =====================================
// WALLET LIVE PRICE
// =====================================

let WALLET_START_TIME = Number(localStorage.getItem("nexoraWalletStartTime"));
if (!WALLET_START_TIME) {
    WALLET_START_TIME = Date.now();
    localStorage.setItem("nexoraWalletStartTime", WALLET_START_TIME);
}

let walletInterval = null;

function calculatePriceAtTime() {
    const now = Date.now();
    const elapsedSeconds = Math.floor((now - WALLET_START_TIME) / 1000);
    const currentStep = Math.floor(elapsedSeconds / STEP_SECONDS);
    const patternIndex = currentStep % PATTERN_LENGTH;

    const cycleTotal = WALLET_PRICE_PATTERN.reduce((a, b) => a + b, 0);
    const completedCycles = Math.floor(currentStep / PATTERN_LENGTH);

    let price = WALLET_BUY_PRICE + (completedCycles * cycleTotal);

    for (let i = 0; i <= patternIndex; i++) {
        price += WALLET_PRICE_PATTERN[i];
    }

    return Math.min(5.00, Math.max(0.01, price));
}

function renderWalletPrice() {
    const walletCurrentPrice = calculatePriceAtTime();

    const totalValue = walletCurrentPrice * WALLET_TOKEN_AMOUNT;
    const profit = (walletCurrentPrice - WALLET_BUY_PRICE) * WALLET_TOKEN_AMOUNT;
    const profitPercent = ((walletCurrentPrice - WALLET_BUY_PRICE) / WALLET_BUY_PRICE) * 100;

    const priceFormatted = "$" + walletCurrentPrice.toFixed(2);
    const totalFormatted = "$" + totalValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const profitFormatted = (profit >= 0 ? "+" : "-") + "$" + Math.abs(profit).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const profitPercentFormatted = (profitPercent >= 0 ? "+" : "") + profitPercent.toFixed(2) + "%";

    let profitClass = "wallet-profit-neutral";
    let priceClass = "wallet-price-neutral";

    if (walletCurrentPrice > WALLET_BUY_PRICE) {
        profitClass = "wallet-profit-up";
        priceClass = "wallet-price-up";
    } else if (walletCurrentPrice < WALLET_BUY_PRICE) {
        profitClass = "wallet-profit-down";
        priceClass = "wallet-price-down";
    }

    const elements = {
        currentPrice: getElement("walletCurrentPrice"),
        totalValue: getElement("walletTotalValue"),
        priceChange: getElement("walletPriceChange"),
        rowPrice: getElement("walletRowPrice"),
        rowValue: getElement("walletRowValue"),
        rowProfit: getElement("walletRowProfit"),
        topbar: getElement("topbarBalance"),
        overviewTotal: getElement("overviewTotal"),
        overviewAvailable: getElement("overviewAvailable"),
        overviewProfit: getElement("overviewProfit"),
        withdrawAvailable: getElement("withdrawAvailable")
    };

    if (elements.currentPrice) {
        elements.currentPrice.textContent = priceFormatted;
        elements.currentPrice.className = priceClass;
    }
    if (elements.totalValue) elements.totalValue.textContent = totalFormatted;
    if (elements.priceChange) {
        elements.priceChange.textContent = profitPercentFormatted;
        elements.priceChange.className = profitClass;
    }
    if (elements.rowPrice) {
        elements.rowPrice.textContent = priceFormatted;
        elements.rowPrice.className = priceClass;
    }
    if (elements.rowValue) elements.rowValue.textContent = totalFormatted;
    if (elements.rowProfit) {
        elements.rowProfit.textContent = profitFormatted + " (" + profitPercentFormatted + ")";
        elements.rowProfit.className = profitClass;
    }
    if (elements.topbar) elements.topbar.textContent = totalFormatted;
    if (elements.overviewTotal) elements.overviewTotal.textContent = totalFormatted;
    if (elements.overviewAvailable) elements.overviewAvailable.textContent = totalFormatted;
    if (elements.overviewProfit) {
        elements.overviewProfit.textContent = profitFormatted;
        elements.overviewProfit.className = profitClass;
    }
    if (elements.withdrawAvailable) elements.withdrawAvailable.textContent = totalFormatted;
}

function startWalletPriceUpdater() {
    if (walletInterval) return;
    renderWalletPrice();
    walletInterval = setInterval(renderWalletPrice, 1000);
}

// =====================================
// RESTORE SESSION
// =====================================

window.addEventListener("DOMContentLoaded", function () {
    const isLoggedIn = localStorage.getItem("nexoraLoggedIn");

    if (isLoggedIn === "true") {
        openDashboard();
    }
});

// =====================================
// CONFIRM DEPOSIT
// =====================================

const confirmDepositBtn = getElement("confirmDepositBtn");

if (confirmDepositBtn) {
    confirmDepositBtn.addEventListener("click", function () {
        const amount = Number(getElement("depositAmount")?.value);
        const reference = getElement("depositReference")?.value.trim();

        if (!amount || amount <= 0) {
            alert("من فضلك أدخل مبلغ إيداع صحيح.");
            return;
        }

        if (!reference) {
            alert("من فضلك أدخل رقم العملية / المرجع.");
            return;
        }

        alert(`تم استلام طلب الإيداع بمبلغ $${amount}.\nرقم المرجع: ${reference}`);
        getElement("depositAmount").value = "";
        getElement("depositReference").value = "";
        getElement("depositNotes").value = "";
    });
}

// =====================================
// RESET WALLET START TIME (for fresh start)
// =====================================

// لو السعر وصل للحد الأقصى، نعيد ضبط الوقت عشان نبدأ من الأول
const currentPrice = calculatePriceAtTime();
if (currentPrice >= 5.00) {
    localStorage.removeItem("nexoraWalletStartTime");
    WALLET_START_TIME = Date.now();
    localStorage.setItem("nexoraWalletStartTime", WALLET_START_TIME);
    console.log("Wallet start time reset! Starting from $1.00");
}

console.log("NEXORA MAIN JS IS WORKING");