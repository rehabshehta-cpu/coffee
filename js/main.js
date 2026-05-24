// --- 1. AMBIENT GLOW CURSOR MECHANICS ---
const cursorGlow = document.getElementById('cursorGlow');
document.addEventListener('mousemove', (e) => {
    if (window.innerWidth > 1024) {
        cursorGlow.style.left = e.clientX + 'px';
        cursorGlow.style.top = e.clientY + 'px';
    }
});

// --- 2. HEADER SCROLL TRANSFORMATION ---
const header = document.getElementById('mainHeader');
window.addEventListener('scroll', () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
    highlightNavOnScroll();
});

// --- 3. FLOATING COFFEE PARTICLE ENGINE ---
const particlesContainer = document.getElementById('particlesContainer');
const count = window.innerWidth < 768 ? 10 : 22;
for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.classList.add('particle');
    const diameter = Math.random() * 6 + 3;
    particle.style.width = `${diameter}px`;
    particle.style.height = `${diameter}px`;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDelay = `${Math.random() * 15}s`;
    particle.style.animationDuration = `${Math.random() * 7 + 11}s`;
    particlesContainer.appendChild(particle);
}

// --- 4. INTERACTIVE MENU NAVIGATION ---
function switchMenuTab(category, btnElement) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.menu-grid').forEach(g => g.classList.remove('active'));
    btnElement.classList.add('active');
    if(category === 'drinks') document.getElementById('drinksGrid').classList.add('active');
    if(category === 'desserts') document.getElementById('dessertsGrid').classList.add('active');
    if(category === 'cold') document.getElementById('coldGrid').classList.add('active');
}

// --- 5. BUILD YOUR ORDER ENGINE DATA ---
const catalogData = {
    Coffee: [
        { name: "قهوة فنجان هادي المحوجة", basePrice: 12.00 },
        { name: "السمار المظبوط", basePrice: 14.50 },
        { name: "لاتيه غزل البنات", basePrice: 13.00 },
        { name: "شاي كشري بالنعناع الجبلي", basePrice: 9.00 }
    ],
    Dessert: [
        { name: "تارت البسبوسة المكرملة", basePrice: 16.00 },
        { name: "عزيزية دمياطي بقرص العسل", basePrice: 15.00 },
        { name: "أم علي بالكرواسون الفاخر", basePrice: 17.50 }
    ],
    Cold: [
        { name: "مستخلص الكركديه الأسواني الفاخر", basePrice: 11.00 },
        { name: "خروب إسكندراني معتق", basePrice: 13.50 }
    ]
};

let currentBuildQty = 1;

function updateBuilderProducts() {
    const categorySelected = document.getElementById('buildCategory').value;
    const productDropdown = document.getElementById('buildProduct');
    productDropdown.innerHTML = '';
    
    catalogData[categorySelected].forEach(item => {
        const opt = document.createElement('option');
        opt.value = item.name;
        opt.textContent = `${item.name} ($${item.basePrice.toFixed(2)})`;
        opt.dataset.price = item.basePrice;
        productDropdown.appendChild(opt);
    });
    calculateBuilderPrice();
}

function toggleExtraElement(element) {
    element.classList.toggle('selected');
    calculateBuilderPrice();
}

function alterBuildQty(change) {
    currentBuildQty += change;
    if(currentBuildQty < 1) currentBuildQty = 1;
    document.getElementById('buildQtyLabel').textContent = currentBuildQty;
    calculateBuilderPrice();
}

function calculateBuilderPrice() {
    const productDropdown = document.getElementById('buildProduct');
    if (!productDropdown.selectedOptions.length) return;
    
    const basePrice = parseFloat(productDropdown.selectedOptions[0].dataset.price);
    const sizeSelection = document.getElementById('buildSize').value;
    
    let structuralCostModifier = 0;
    let sizeTextAr = "فنجان صغير رايق";
    if(sizeSelection === "Medium") { structuralCostModifier = 2.00; sizeTextAr = "مج منسق (وسط)"; }
    if(sizeSelection === "Large") { structuralCostModifier = 4.50; sizeTextAr = "كوب ملكي (كبير)"; }

    let extrasCostSum = 0;
    document.querySelectorAll('.extra-option.selected').forEach(opt => {
        extrasCostSum += parseFloat(opt.dataset.price);
    });

    const unitCost = basePrice + structuralCostModifier + extrasCostSum;
    const absoluteCostTotal = unitCost * currentBuildQty;

    document.getElementById('previewTitle').textContent = productDropdown.value;
    document.getElementById('previewDetails').textContent = `تظبيط وهندسة الفنجان: ${sizeTextAr}`;
    document.getElementById('previewTotalLabel').textContent = `$${absoluteCostTotal.toFixed(2)}`;
    
    return {
        name: productDropdown.value,
        size: sizeTextAr,
        qty: currentBuildQty,
        total: absoluteCostTotal,
        extras: Array.from(document.querySelectorAll('.extra-option.selected')).map(el => el.textContent.split(' (')[0])
    };
}

// --- 6. LUXURY LIVE CART SIDEBAR CORE LOGIC ---
let internalCart = [];

function toggleCart(openState) {
    const sidebar = document.getElementById('cartSidebar');
    if (openState) sidebar.classList.add('active');
    else sidebar.classList.remove('active');
}

function commitBuilderToCart() {
    const formulation = calculateBuilderPrice();
    internalCart.push(formulation);
    renderCartUI();
    toggleCart(true);
}

function triggerQuickReorder() {
    const fastOrderItem = {
        name: "قهوة فنجان هادي المحوجة",
        size: "مج منسق (وسط)",
        qty: 1,
        total: 14.00,
        extras: ["وش قشطة بلدي إضافي"]
    };
    internalCart.push(fastOrderItem);
    renderCartUI();
    toggleCart(true);
}

function removeCartElement(index) {
    internalCart.splice(index, 1);
    renderCartUI();
}

function renderCartUI() {
    const wrapper = document.getElementById('cartItemsWrapper');
    const counterLabel = document.getElementById('cartCountLabel');
    wrapper.innerHTML = '';
    
    let rawSubtotal = 0;
    internalCart.forEach((item, index) => {
        rawSubtotal += item.total;
        const node = document.createElement('div');
        node.classList.add('cart-item');
        node.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name} <span style="font-size:0.75rem; color:var(--muted-gold);">x${item.qty}</span></h4>
                <p>الحجم: ${item.size} ${item.extras.length ? ' | الحبشة: ' + item.extras.join(', ') : ''}</p>
            </div>
            <div class="cart-item-right">
                <div class="cart-item-price">$${item.total.toFixed(2)}</div>
                <button class="cart-item-remove" onclick="removeCartElement(${index})"><i class="fa-solid fa-trash-can"></i></button>
            </div>
        `;
        wrapper.appendChild(node);
    });

    counterLabel.textContent = internalCart.length;
    const curationFee = internalCart.length > 0 ? 5.00 : 0.00;
    const grandFinalSum = rawSubtotal + curationFee;

    document.getElementById('subtotalLabel').textContent = `$${rawSubtotal.toFixed(2)}`;
    document.getElementById('serviceFeeLabel').textContent = `$${curationFee.toFixed(2)}`;
    document.getElementById('finalTotalLabel').textContent = `$${grandFinalSum.toFixed(2)}`;
}

function executeCheckoutSequence() {
    if(internalCart.length === 0) return;
    toggleCart(false);
    document.getElementById('trackingIDInput').value = "FH-9821";
    processTrackingSearch();
    document.getElementById('tracking').scrollIntoView({ behavior: "smooth" });
    internalCart = [];
    renderCartUI();
}

// --- 7. REALTIME LIVE ORDER TRACKING PIPELINE ---
function processTrackingSearch() {
    const tokenVal = document.getElementById('trackingIDInput').value.trim();
    if(!tokenVal) return;

    const trackingContainer = document.getElementById('trackerDisplay');
    trackingContainer.style.display = 'block';
    setTimeout(() => { trackingContainer.style.opacity = '1'; }, 50);

    const timelineBar = document.getElementById('trackerLineProgress');
    const nodePrep = document.getElementById('node-prep');
    const nodeBrew = document.getElementById('node-brew');
    const heading = document.getElementById('statusHeading');
    const subtext = document.getElementById('statusParagraph');

    const isMobile = window.innerWidth < 768;
    if(isMobile) timelineBar.style.height = '20%'; else timelineBar.style.width = '25%';
    
    setTimeout(() => {
        if(isMobile) timelineBar.style.height = '40%'; else timelineBar.style.width = '50%';
        nodePrep.classList.remove('active');
        nodePrep.classList.add('completed');
        nodeBrew.classList.add('active');
        heading.textContent = "فنجانك دلوقتي بيستوي ع السبرتاية بروقان بال";
        subtext.textContent = "مرحلة التلقيم المعياري والترشيح الهادي جارية حالياً عشان نضمن عزل أي مرارة ونطلع طعم البن المظبوط الأصلي.";
    }, 4000);
}

// --- 8. RESERVATION & MODAL CONTROLS ---
const reservationForm = document.getElementById('luxuryReservationForm');
const resModal = document.getElementById('reservationModal');

reservationForm.addEventListener('submit', (e) => {
    e.preventDefault();
    resModal.classList.add('active');
});

function closeReservationModal() {
    resModal.classList.remove('active');
    reservationForm.reset();
}

function navigateToTrackingTab() {
    resModal.classList.remove('active');
    document.getElementById('trackingIDInput').value = "FH-RESERVE";
    document.getElementById('trackerDisplay').style.display = 'block';
    document.getElementById('trackerDisplay').style.opacity = '1';
    const isMobile = window.innerWidth < 768;
    if(isMobile) document.getElementById('trackerLineProgress').style.height = '100%'; else document.getElementById('trackerLineProgress').style.width = '100%';
    document.getElementById('statusHeading').textContent = "طاولتك الهادية والركينة اتأكدت بالملي";
    document.getElementById('statusParagraph').textContent = "تم ضبط وتخصيص ركنك المعزول بعيد عن ممرات الحركة والزحام لضمان أعلى مستويات السلطنة الفاخرة.";
    document.getElementById('tracking').scrollIntoView({ behavior: "smooth" });
}

// --- 9. MOBILE NAVIGATION OVERLAY TOGGLE ---
const mobileToggle = document.getElementById('mobileToggle');
const navMenu = document.getElementById('navMenu');

mobileToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    const icon = mobileToggle.querySelector('i');
    icon.classList.toggle('fa-bars');
    icon.classList.toggle('fa-xmark');
});

document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        const icon = mobileToggle.querySelector('i');
        icon.classList.add('fa-bars');
        icon.classList.remove('fa-xmark');
    });
});

const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section');
function highlightNavOnScroll() {
    let scrollPos = window.scrollY + 120;
    sections.forEach(section => {
        if (section.offsetTop && scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${section.getAttribute('id')}`) link.classList.add('active');
            });
        }
    });
}

updateBuilderProducts();
