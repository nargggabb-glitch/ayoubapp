const firebaseConfig = { databaseURL: "https://akhdemli-ace46-default-rtdb.europe-west1.firebasedatabase.app/" };
firebase.initializeApp(firebaseConfig);
const db = firebase.database().ref('v6_production');

const TELEGRAM_TOKEN = "ضع_هنا_التوكن";
const TELEGRAM_CHAT_ID = "ضع_هنا_الايدي";

const PROFESSIONS = {
    "كهربائي": { icon: "fa-bolt", color: "#fbff00" },
    "سباك": { icon: "fa-faucet", color: "#00ccff" },
    "بناء": { icon: "fa-trowel-bricks", color: "#ff9100" },
    "دهان": { icon: "fa-paint-roller", color: "#00ff44" },
    "ميكانيكي": { icon: "fa-car", color: "#ff006a" },
    "تبريد": { icon: "fa-snowflake", color: "#00ffff" },
    "خياطة": { icon: "fa-scissors", color: "#ff00d4" },
    "تصليح هواتف": { icon: "fa-mobile-alt", color: "#0077ff" },
    "نقل": { icon: "fa-truck", color: "#ffcc00" }
};

const ALGERIA_STATES = ["01 أدرار", "02 الشلف", "03 الأغواط", "04 أم البواقي", "05 باتنة", "06 بجاية", "07 بسكرة", "08 بشار", "09 البليدة", "10 البويرة", "11 تمنراست", "12 تبسة", "13 تلمسان", "14 تيارت", "15 تيزي وزو", "16 الجزائر", "17 الجلفة", "18 جيجل", "19 سطيف", "20 سعيدة", "21 سكيكدة", "22 سيدي بلعباس", "23 عنابة", "24 قالمة", "25 قسنطينة", "26 المدية", "27 مستغانم", "28 المسيلة", "29 معسكر", "30 ورقلة", "31 وهران", "32 البيض", "33 إليزي", "34 برج بوعريريج", "35 بومرداس", "36 الطارف", "37 تندوف", "38 تسمسيلت", "39 الوادي", "40 خنشلة", "41 سوق أهراس", "42 تيبازة", "43 ميلة", "44 عين الدفلى", "45 النعامة", "46 عين تموشنت", "47 غرداية", "48 غليزان", "49 تيميمون", "50 برج باجي مختار", "51 أولاد جلال", "52 بني عباس", "53 عين صالح", "54 عين قزام", "55 تقرت", "56 جانت", "57 المغير", "58 المنيعة"];

let workersData = [];
let currentCategory = null;
let tempWorkerData = null;

window.onload = () => {
    const sSelect = document.getElementById('f-state');
    const jSelect = document.getElementById('f-job');
    ALGERIA_STATES.forEach(s => sSelect.innerHTML += `<option value="${s}">${s}</option>`);
    Object.keys(PROFESSIONS).forEach(j => jSelect.innerHTML += `<option value="${j}">${j}</option>`);

    db.on('value', snap => {
        const val = snap.val();
        workersData = val ? Object.keys(val).map(k => ({id:k, ...val[k]})) : [];
        if(currentCategory) showWorkers(currentCategory); else showHome();
    });

    setTimeout(() => {
        document.getElementById('splash').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('splash').style.display = 'none';
            document.getElementById('app').classList.remove('hidden');
        }, 800);
    }, 3000);
};

function showHome() {
    currentCategory = null;
    document.getElementById('backBtn').classList.add('hidden');
    const container = document.getElementById('mainContainer');
    container.innerHTML = '<div class="grid" id="jobGrid"></div>';
    Object.keys(PROFESSIONS).forEach(p => {
        document.getElementById('jobGrid').innerHTML += `<div class="cat-card" onclick="showWorkers('${p}')" style="--clr:${PROFESSIONS[p].color}"><i class="fas ${PROFESSIONS[p].icon}"></i><span>${p}</span></div>`;
    });
}

function showWorkers(cat, minRate = 'all') {
    currentCategory = cat;
    document.getElementById('backBtn').classList.remove('hidden');
    const container = document.getElementById('mainContainer');
    container.innerHTML = '';

    let filtered = workersData.filter(w => w.job === cat && w.verified === true);
    if(minRate !== 'all') filtered = filtered.filter(w => (w.rating || 5) >= parseInt(minRate));

    filtered.forEach(w => {
        const rating = Math.round(w.rating || 5);
        let stars = '';
        for(let i=1; i<=5; i++) {
            stars += `<i class="fa-star ${i <= rating ? 'fas active' : 'far'}" onclick="updateRating('${w.id}', ${i})"></i>`;
        }

        container.innerHTML += `
        <div class="worker-card">
            <div class="card-header">
                <div class="stars-display">${stars}</div>
                <span class="rating-num">${w.rating || 5}.0</span>
            </div>
            <h3>${w.name}</h3>
            <p><i class="fas fa-map-marker-alt"></i> ${w.state} - ${w.city}</p>
            <div class="info-box">${w.info}</div>
            <div class="card-actions">
                <a href="tel:${w.phone}" class="btn-call"><i class="fas fa-phone-alt"></i> اتصال</a>
                <a href="https://wa.me/213${w.phone}" class="btn-wa"><i class="fab fa-whatsapp"></i></a>
            </div>
        </div>`;
    });
}

function updateRating(workerId, newRate) {
    db.child(workerId).update({ rating: newRate }).then(() => alert("تم تحديث التقييم بنجاح!"));
}

function filterByRating() {
    const val = document.getElementById('ratingFilter').value;
    if(currentCategory) showWorkers(currentCategory, val);
}

function saveData() {
    const data = {
        name: document.getElementById('f-name').value,
        job: document.getElementById('f-job').value,
        state: document.getElementById('f-state').value,
        city: document.getElementById('f-city').value,
        phone: document.getElementById('f-phone').value,
        info: document.getElementById('f-info').value,
        verified: false,
        rating: 5
    };
    if(data.name && data.phone.length >= 10) {
        tempWorkerData = data;
        document.getElementById('modal').classList.add('hidden');
        document.getElementById('payment-gate').classList.remove('hidden');
    } else { alert("يرجى التأكد من البيانات"); }
}

function activateApp() {
    const ref = document.getElementById('p-ref').value.trim();
    if(!/^\d{5,15}$/.test(ref)) return alert("رقم العملية غير صحيح");
    db.push({...tempWorkerData, paymentID: ref}).then(() => {
        const msg = `💰 طلب جديد\n👤 ${tempWorkerData.name}\n🛠 ${tempWorkerData.job}\n🔢 ID: ${ref}`;
        fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage?chat_id=${TELEGRAM_CHAT_ID}&text=${encodeURIComponent(msg)}`);
        alert("تم الإرسال للمراجعة");
        location.reload();
    });
}

function cancelPayment() { document.getElementById('payment-gate').classList.add('hidden'); tempWorkerData = null; }
function copyRIP() { navigator.clipboard.writeText("00799999002134567899"); alert("تم نسخ الـ RIP"); }
function openModal() { document.getElementById('modal').classList.remove('hidden'); }
function closeModal() { document.getElementById('modal').classList.add('hidden'); }