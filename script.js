/* ========== SAFE STORAGE ========== */
const storage = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  },
  set(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (e) {}
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }
};

/* ========== GLOBAL ERROR HANDLER ========== */
window.addEventListener("error", (e) => {
  console.error("[FirstInvestCopilot] Runtime error:", e.error || e.message);
});

/* ========== HELPERS ========== */
function chartReady() {
  return typeof Chart !== "undefined";
}

function resizeAllCharts() {
  Object.keys(charts).forEach(k => {
    const c = charts[k];
    if (c && typeof c.resize === "function") {
      try { c.resize(); } catch (e) {}
    }
  });
}

/* ========== STATE ========== */
let currentStep = 1;
let currentLang = storage.get("fi_lang", "english");
let selectedTicket = 100;
let calculatedSurplus = 1200;
let calculatedRisk = "Conservative";
let charts = {};
let portfolio = [];
try {
  portfolio = JSON.parse(storage.get("fi_portfolio", "[]")) || [];
} catch (e) {
  portfolio = [];
}
let pendingInvestment = null;
let liveTimer = null;
let tickerTimer = null;
let modalChart = null;
let activeFund = null;

/* ========== FUND LIBRARY ========== */
const fundLibrary = [
  { id: "f1", name: "Paytm Nifty 50 Index Fund", category: "Index", risk: "Moderate", ret1: 12.4, ret3: 14.2, ret5: 13.8, minSIP: 100, nav: 152.34, aum: "₹2,340 Cr", rating: 4.5, desc: "Tracks NIFTY 50 with low cost. Suitable for first-time investors seeking diversified large-cap exposure." },
  { id: "f2", name: "ICICI Prudential Bluechip Fund", category: "Large Cap", risk: "Moderate", ret1: 14.1, ret3: 15.6, ret5: 14.9, minSIP: 500, nav: 84.21, aum: "₹8,120 Cr", rating: 4.6, desc: "Invests in India's top 100 companies. Lower volatility than mid/small caps." },
  { id: "f3", name: "Axis Midcap Fund", category: "Mid Cap", risk: "High", ret1: 18.2, ret3: 19.4, ret5: 17.6, minSIP: 500, nav: 112.45, aum: "₹5,430 Cr", rating: 4.3, desc: "Focuses on emerging mid-cap businesses with higher growth potential and higher volatility." },
  { id: "f4", name: "SBI Small Cap Fund", category: "Small Cap", risk: "High", ret1: 21.5, ret3: 22.1, ret5: 20.4, minSIP: 500, nav: 96.78, aum: "₹3,210 Cr", rating: 4.1, desc: "High-growth small-cap companies. Best for long-term investors with high risk appetite." },
  { id: "f5", name: "Parag Parikh Flexi Cap Fund", category: "Flexi Cap", risk: "Moderate", ret1: 15.3, ret3: 16.8, ret5: 15.7, minSIP: 500, nav: 74.56, aum: "₹6,780 Cr", rating: 4.4, desc: "Flexible allocation across large, mid and small caps with some international exposure." },
  { id: "f6", name: "Mirae Asset Tax Saver Fund", category: "ELSS", risk: "Moderate", ret1: 13.8, ret3: 15.1, ret5: 14.5, minSIP: 500, nav: 58.92, aum: "₹4,560 Cr", rating: 4.5, desc: "Tax-saving mutual fund with 3-year lock-in. Diversified equity portfolio." },
  { id: "f7", name: "HDFC Liquid Fund", category: "Debt", risk: "Low", ret1: 6.8, ret3: 6.2, ret5: 6.5, minSIP: 100, nav: 1236.45, aum: "₹12,300 Cr", rating: 4.7, desc: "Invests in short-term money market instruments. Low volatility, high liquidity." },
  { id: "f8", name: "Kotak Short Duration Fund", category: "Debt", risk: "Low", ret1: 7.4, ret3: 7.1, ret5: 7.3, minSIP: 100, nav: 2845.12, aum: "₹7,890 Cr", rating: 4.4, desc: "Moderate duration debt fund for stable income with low risk." },
  { id: "f9", name: "HDFC Balanced Advantage Fund", category: "Hybrid", risk: "Moderate", ret1: 10.6, ret3: 11.8, ret5: 11.2, minSIP: 500, nav: 42.67, aum: "₹9,450 Cr", rating: 4.3, desc: "Dynamically balances equity and debt. Suitable for conservative first-time investors." },
  { id: "f10", name: "ICICI Equity Savings Fund", category: "Hybrid", risk: "Low", ret1: 9.2, ret3: 10.1, ret5: 9.8, minSIP: 500, nav: 31.89, aum: "₹3,670 Cr", rating: 4.2, desc: "Low-volatility hybrid with arbitrage and debt exposure." },
  { id: "f11", name: "SBI Gold Fund", category: "Gold", risk: "Moderate", ret1: 11.4, ret3: 10.8, ret5: 11.1, minSIP: 100, nav: 28.45, aum: "₹2,980 Cr", rating: 4.0, desc: "Tracks domestic gold prices. Useful for diversification and inflation hedge." },
  { id: "f12", name: "UTI Nifty Next 50 Index Fund", category: "Index", risk: "Moderate", ret1: 13.6, ret3: 15.2, ret5: 14.6, minSIP: 100, nav: 68.12, aum: "₹1,890 Cr", rating: 4.2, desc: "Tracks NIFTY Next 50. Diversified exposure to emerging large caps." },
  { id: "f13", name: "Quant Value Fund", category: "Flexi Cap", risk: "Moderate", ret1: 16.4, ret3: 17.2, ret5: 16.1, minSIP: 500, nav: 92.34, aum: "₹4,120 Cr", rating: 4.4, desc: "Value-oriented fund investing in undervalued businesses across market caps." },
  { id: "f14", name: "Aditya Birla Corporate Bond Fund", category: "Debt", risk: "Low", ret1: 7.1, ret3: 6.9, ret5: 7.0, minSIP: 100, nav: 1120.78, aum: "₹6,540 Cr", rating: 4.5, desc: "Invests in high-rated corporate bonds. Low credit risk." },
  { id: "f15", name: "Motilal Oswal Midcap Index Fund", category: "Index", risk: "High", ret1: 17.8, ret3: 18.9, ret5: 17.4, minSIP: 100, nav: 45.67, aum: "₹980 Cr", rating: 4.1, desc: "Passive mid-cap index fund with low expense ratio." },
  { id: "f16", name: "Axis ELSS Tax Saver Fund", category: "ELSS", risk: "Moderate", ret1: 14.2, ret3: 15.4, ret5: 14.8, minSIP: 500, nav: 66.23, aum: "₹3,890 Cr", rating: 4.4, desc: "Direct plan ELSS for tax saving with lower expense ratio." },
  { id: "f17", name: "SBI Equity Hybrid Fund", category: "Hybrid", risk: "Moderate", ret1: 12.8, ret3: 13.9, ret5: 13.2, minSIP: 500, nav: 55.89, aum: "₹5,230 Cr", rating: 4.3, desc: "Higher equity allocation hybrid for long-term growth." },
  { id: "f18", name: "Nippon India Gold Savings Fund", category: "Gold", risk: "Moderate", ret1: 11.8, ret3: 11.2, ret5: 11.5, minSIP: 100, nav: 21.34, aum: "₹1,760 Cr", rating: 4.0, desc: "Invests in gold ETFs. Convenient gold exposure without physical storage." },
  { id: "f19", name: "HDFC Index Fund Nifty 50", category: "Index", risk: "Moderate", ret1: 12.5, ret3: 14.3, ret5: 13.9, minSIP: 100, nav: 168.42, aum: "₹3,120 Cr", rating: 4.5, desc: "Low-cost passive fund tracking NIFTY 50 index." },
  { id: "f20", name: "Mirae Asset Large Cap Fund", category: "Large Cap", risk: "Moderate", ret1: 13.9, ret3: 15.4, ret5: 14.7, minSIP: 500, nav: 92.15, aum: "₹7,230 Cr", rating: 4.5, desc: "Core large-cap fund with consistent long-term track record." },
  { id: "f21", name: "Kotak Emerging Equity Fund", category: "Mid Cap", risk: "High", ret1: 17.6, ret3: 18.7, ret5: 17.2, minSIP: 500, nav: 118.34, aum: "₹4,650 Cr", rating: 4.2, desc: "Quality mid-cap businesses with strong growth visibility." },
  { id: "f22", name: "Nippon India Small Cap Fund", category: "Small Cap", risk: "High", ret1: 22.1, ret3: 22.8, ret5: 20.9, minSIP: 500, nav: 142.78, aum: "₹6,120 Cr", rating: 4.3, desc: "High-growth small-cap portfolio for aggressive investors." },
  { id: "f23", name: "SBI Flexicap Fund", category: "Flexi Cap", risk: "Moderate", ret1: 14.8, ret3: 16.1, ret5: 15.3, minSIP: 500, nav: 78.45, aum: "₹5,890 Cr", rating: 4.3, desc: "Flexible allocation across market caps based on opportunities." },
  { id: "f24", name: "Franklin India Ultra Short Bond Fund", category: "Debt", risk: "Low", ret1: 6.5, ret3: 6.1, ret5: 6.3, minSIP: 100, nav: 28.92, aum: "₹4,230 Cr", rating: 4.2, desc: "Ultra short duration debt fund with high liquidity." }
];

let liveMarketData = fundLibrary.slice(0, 10).map(f => ({
  ...f,
  prevNav: f.nav,
  changePct: 0
}));

/* ========== TRANSLATIONS ========== */
const translations = {
  english: {
    journeyTitle: "4-Step User Journey",
    step1Title: "Connect Paytm & UPI",
    step1Desc: "Consent-first wallet/UPI link",
    step2Title: "AI Cash-Flow & Risk",
    step2Desc: "Surplus and comfort assessment",
    step3Title: "AI Explains Clearly",
    step3Desc: "Rupee starting amount nudge",
    step4Title: "Invest & 30-Day Review",
    step4Desc: "First micro-SIP plus check-in",
    engineTitle: "AI Decision Engine (Live)",
    engineSurplusLabel: "Surplus Estimator",
    engineRiskLabel: "Risk Comfort Scorer",
    engineProductLabel: "Entry Product Recommender",
    engineNudgeLabel: "Nudge Engine",
    engineNote: "Without AI, this becomes a generic mutual-fund onboarding page.",
    view1Heading: "Connect Paytm & UPI (Consent-First)",
    view1Sub: "No forms, no paperwork. AI reads cash-flow patterns to find safe investable surplus.",
    consentWalletTxt: "Link Paytm Wallet & UPI transaction history (Read-only)",
    consentSafetyTxt: "Keep 3-month emergency buffer untouched in FD/Savings",
    mockTxHeading: "Simulated UPI Cash-Flow Preview (Last 30 Days)",
    txSalary: "Salary / Incoming UPI",
    txRent: "Rent & Utilities",
    txGroceries: "Groceries & Kirana UPI",
    txBills: "Recharge & Bills",
    txLifestyle: "Lifestyle / Misc",
    cashflowChartTitle: "Cash-Flow Overview",
    categoryChartTitle: "Expense Categories",
    btnAnalyze: "Analyze with AI Copilot →",
    view2Heading: "AI Assesses Cash Flow & Risk Comfort",
    view2Sub: "Adjust your real behaviour or run the automated UPI assessment.",
    lblIncome: "Monthly Incoming (₹)",
    lblExpense: "Monthly Spend (₹)",
    riskQuizHeading: "Risk Comfort Scorer (Behavioural Signals)",
    q1: "1. If the market drops 10%, what will you do?",
    q2: "2. What is your investment horizon?",
    q3: "3. Where are your savings currently?",
    riskRadarTitle: "Risk Profile Radar",
    allocationTitle: "Suggested Allocation",
    btnRunAI: "Run AI Surplus & Risk Engine ⚡",
    view3Heading: "AI Copilot Explains in Your Language",
    view3Sub: "Zero jargon. Clear rupee amount, safety buffer, and first step.",
    noGuaranteeTag: "No guaranteed returns • Educational guidance only",
    chip1: "What is the risk?",
    chip2: "How is it better than FD?",
    chip3: "Why start with just ₹100?",
    chip4: "What about inflation?",
    chip5: "Can I withdraw anytime?",
    chip6: "What about tax?",
    chatPlaceholder: "Click any question chip — AI will respond based on your profile instantly.",
    recommendedProduct: "Recommended Entry Product",
    sebiDisclaimer: "Disclaimer: Market-linked investments are subject to market risks. AI never promises profits or gives stock tips.",
    btnStartInvest: "Start ₹100 Micro-SIP →",
    view4Heading: "First Micro-SIP & 30-Day Nudge Engine",
    view4Sub: "Small-ticket entry without anxiety. Review scheduled after 30 days.",
    lblTicket: "Choose First Ticket Size:",
    lblMonthlySIP: "Monthly SIP Amount (₹)",
    lblExpectedReturn: "Expected Annual Return (%)",
    lblYears: "Investment Duration (Years)",
    projectionLabel: "Projected Corpus",
    investedLabel: "Total Invested",
    hypoNote: "*Hypothetical illustration, not a guarantee",
    sipChartTitle: "SIP Growth Projection",
    goalPlannerTitle: "Goal Planner — Required Monthly SIP",
    goalTargetLabel: "Target Amount (₹)",
    goalYearsLabel: "Years",
    goalReturnLabel: "Expected Return (%)",
    btnCalcGoal: "Calculate Required SIP",
    btnConfirmSIP: "Confirm First Micro-SIP (UPI Autopay)",
    sipSuccessTitle: "Your First Micro-SIP is Active!",
    simulateDay30: "Simulate 30-Day AI Check-In Nudge",
    btnDay30: "Trigger Day-30 Nudge 🔔",
    trustTitle: "Built Safe & Compliant",
    comp1: "No Guaranteed Returns — AI never promises profits",
    comp2: "No Stock Tips — only diversified goal-based guidance",
    comp3: "SEBI-Compliant — disclaimers on every recommendation",
    comp4: "Educational Framing — guidance, not advice",
    pilotTitle: "Hackathon Pilot Proof (A/B)",
    pilotSub: "Simulated 45-day experiment with 5k–10k users",
    pilotFoot: "30-Day Retention: 72% • Avg First Invest: ₹145"
  },
  hindi: {
    journeyTitle: "4-चरणीय उपयोगकर्ता यात्रा",
    step1Title: "Paytm और UPI जोड़ें",
    step1Desc: "सहमति-आधारित वॉलेट/UPI लिंक",
    step2Title: "AI कैश-फ्लो और जोखिम",
    step2Desc: "बचत सरप्लस और जोखिम आकलन",
    step3Title: "AI स्पष्ट रूप से समझाता है",
    step3Desc: "रुपये में शुरुआती राशि का सुझाव",
    step4Title: "निवेश और 30-दिन समीक्षा",
    step4Desc: "पहला माइक्रो-SIP और फॉलो-अप",
    engineTitle: "AI निर्णय इंजन (लाइव)",
    engineSurplusLabel: "बचत सरप्लस अनुमानक",
    engineRiskLabel: "जोखिम सहनशीलता स्कोरर",
    engineProductLabel: "पहला उत्पाद सुझावक",
    engineNudgeLabel: "नज इंजन",
    engineNote: "AI के बिना यह केवल एक सामान्य म्यूचुअल फंड ऑनबोर्डिंग पेज बन जाता है।",
    view1Heading: "Paytm और UPI कनेक्ट करें (सहमति-आधारित)",
    view1Sub: "कोई फॉर्म नहीं, कोई कागजी कार्रवाई नहीं। AI सुरक्षित निवेश योग्य बचत खोजता है।",
    consentWalletTxt: "Paytm वॉलेट और UPI लेन-देन इतिहास लिंक करें (केवल पढ़ने के लिए)",
    consentSafetyTxt: "3 महीने का आपातकालीन फंड FD/बचत में सुरक्षित रखें",
    mockTxHeading: "सिम्युलेटेड UPI कैश-फ्लो (पिछले 30 दिन)",
    txSalary: "वेतन / आने वाला UPI",
    txRent: "किराया और बिल",
    txGroceries: "किराना और UPI खर्च",
    txBills: "रिचार्ज और बिल",
    txLifestyle: "जीवनशैली / अन्य",
    cashflowChartTitle: "कैश-फ्लो अवलोकन",
    categoryChartTitle: "खर्च श्रेणियाँ",
    btnAnalyze: "AI कॉपायलट से विश्लेषण करें →",
    view2Heading: "AI कैश फ्लो और जोखिम सहनशीलता का आकलन",
    view2Sub: "अपनी वास्तविक आदतें समायोजित करें या स्वचालित मूल्यांकन चलाएं।",
    lblIncome: "मासिक आय (₹)",
    lblExpense: "मासिक खर्च (₹)",
    riskQuizHeading: "जोखिम सहनशीलता स्कोरर (व्यवहार संकेत)",
    q1: "1. बाजार 10% गिरे तो आप क्या करेंगे?",
    q2: "2. आपका निवेश काल क्या है?",
    q3: "3. आपकी बचत अभी कहाँ है?",
    riskRadarTitle: "जोखिम प्रोफ़ाइल रडार",
    allocationTitle: "सुझाया गया आवंटन",
    btnRunAI: "AI सरप्लस और रिस्क इंजन चलाएं ⚡",
    view3Heading: "AI कॉपायलट आपकी भाषा में समझाता है",
    view3Sub: "कोई कठिन शब्द नहीं। स्पष्ट राशि, सुरक्षा बफर और पहला कदम।",
    noGuaranteeTag: "कोई गारंटीड रिटर्न नहीं • केवल शैक्षिक मार्गदर्शन",
    chip1: "जोखिम क्या है?",
    chip2: "FD से बेहतर कैसे है?",
    chip3: "सिर्फ ₹100 क्यों?",
    chip4: "महंगाई का क्या असर?",
    chip5: "क्या मैं कभी भी निकाल सकता हूँ?",
    chip6: "टैक्स का क्या नियम है?",
    chatPlaceholder: "किसी भी प्रश्न पर क्लिक करें — AI तुरंत आपके प्रोफाइल अनुसार उत्तर देगा।",
    recommendedProduct: "अनुशंसित पहला उत्पाद",
    sebiDisclaimer: "अस्वीकरण: मार्केट-लिंक्ड निवेश बाजार जोखिमों के अधीन हैं। AI कभी मुनाफे की गारंटी नहीं देता।",
    btnStartInvest: "₹100 माइक्रो-SIP शुरू करें →",
    view4Heading: "पहला माइक्रो-SIP और 30-दिन नज इंजन",
    view4Sub: "बिना चिंता के छोटी शुरुआत। 30 दिन बाद समीक्षा।",
    lblTicket: "पहली राशि चुनें:",
    lblMonthlySIP: "मासिक SIP राशि (₹)",
    lblExpectedReturn: "अपेक्षित वार्षिक रिटर्न (%)",
    lblYears: "निवेश अवधि (वर्ष)",
    projectionLabel: "अनुमानित कॉर्पस",
    investedLabel: "कुल निवेश",
    hypoNote: "*काल्पनिक उदाहरण, गारंटी नहीं",
    sipChartTitle: "SIP वृद्धि प्रक्षेपण",
    goalPlannerTitle: "लक्ष्य योजनाकार — आवश्यक मासिक SIP",
    goalTargetLabel: "लक्ष्य राशि (₹)",
    goalYearsLabel: "वर्ष",
    goalReturnLabel: "अपेक्षित रिटर्न (%)",
    btnCalcGoal: "आवश्यक SIP की गणना करें",
    btnConfirmSIP: "पहला माइक्रो-SIP शुरू करें (UPI ऑटोपे)",
    sipSuccessTitle: "आपका पहला माइक्रो-SIP सक्रिय हो गया!",
    simulateDay30: "30-दिन का AI चेक-इन नज सिम्युलेट करें",
    btnDay30: "30-दिन नज ट्रिगर करें 🔔",
    trustTitle: "सुरक्षित और अनुपालन-योग्य",
    comp1: "कोई गारंटीड रिटर्न नहीं — AI कभी मुनाफे की गारंटी नहीं देता",
    comp2: "कोई स्टॉक टिप्स नहीं — केवल विविध लक्ष्य-आधारित मार्गदर्शन",
    comp3: "SEBI-अनुपालन — हर सुझाव पर अस्वीकरण",
    comp4: "शैक्षिक ढांचा — सलाह नहीं, मार्गदर्शन",
    pilotTitle: "हैकाथॉन पायलट प्रमाण (A/B)",
    pilotSub: "5k–10k उपयोगकर्ताओं के साथ 45-दिन का सिम्युलेटेड प्रयोग",
    pilotFoot: "30-दिन रिटेंशन: 72% • औसत पहला निवेश: ₹145"
  }
};

/* ========== DOM REFS ========== */
const $ = (id) => document.getElementById(id);

const steps = document.querySelectorAll(".step");
const views = document.querySelectorAll(".view-step");
const tabBtns = document.querySelectorAll(".tab-btn");
const tabViews = document.querySelectorAll(".tab-view");

const incomeSlider = $("incomeSlider");
const expenseSlider = $("expenseSlider");
const incomeVal = $("incomeVal");
const expenseVal = $("expenseVal");

const sipAmountSlider = $("sipAmountSlider");
const sipAmountVal = $("sipAmountVal");
const expectedReturnSlider = $("expectedReturnSlider");
const returnVal = $("returnVal");
const yearsSlider = $("yearsSlider");
const yearsVal = $("yearsVal");

/* ========== NAVIGATION ========== */
function switchTab(tab) {
  tabBtns.forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  tabViews.forEach(v => v.classList.toggle("active", v.id === `tab-${tab}`));

  setTimeout(resizeAllCharts, 80);

  if (tab === "market") startLiveChart();
  if (tab === "portfolio") renderPortfolio();
}

function goToStep(step) {
  currentStep = step;
  switchTab("journey");
  steps.forEach(s => s.classList.toggle("active", Number(s.dataset.step) === step));
  views.forEach(v => v.classList.toggle("active", v.id === `view-${step}`));
  setTimeout(resizeAllCharts, 80);
}

/* ========== TEXT HELPERS ========== */
function setNudgeText() {
  const el = $("nudgeText");
  if (!el) return;
  const amount = calculatedSurplus.toLocaleString("en-IN");
  el.textContent = currentLang === "hindi"
    ? `"आप हर महीने ₹${amount} सुरक्षित निवेश कर सकते हैं। ₹100 से शुरू करें?"`
    : `"You can safely invest ₹${amount} every month. Start with just ₹100?"`;
}

function setDay30Text() {
  const el = $("day30Result");
  if (!el || el.classList.contains("hidden")) return;
  el.innerHTML = currentLang === "hindi"
    ? `🔔 <strong>दिन 30 नज:</strong> "बधाई हो! आपका पहला निवेश सक्रिय है और आप शांत रहे। क्या अगले महीने SIP ₹250 करना चाहेंगे?"`
    : `🔔 <strong>Day 30 Nudge:</strong> "Congratulations! Your first investment is active and you stayed calm. Would you like to increase next month's SIP to ₹250?"`;
}

function setReceiptText() {
  const el = $("sipReceiptText");
  if (!el) return;
  const amount = Number(sipAmountSlider.value);
  el.textContent = currentLang === "hindi"
    ? `₹${amount} मासिक SIP ${calculatedRisk} प्रवेश उत्पाद में शुरू हुआ।`
    : `₹${amount} monthly SIP started in ${calculatedRisk} entry product.`;
}

function updateDynamicTexts() {
  setNudgeText();
  setDay30Text();
  const sp = $("successPanel");
  if (sp && !sp.classList.contains("hidden")) setReceiptText();
}

function applyLanguage(lang) {
  currentLang = lang;
  storage.set("fi_lang", lang);
  const dict = translations[lang];

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });

  updateDynamicTexts();

  const fundsTab = $("tab-funds");
  if (fundsTab && fundsTab.classList.contains("active")) {
    renderFunds();
  }
}

/* ========== SLIDERS ========== */
function updateSliders() {
  const inc = Number(incomeSlider.value);
  const exp = Number(expenseSlider.value);
  incomeVal.textContent = `₹${inc.toLocaleString("en-IN")}`;
  expenseVal.textContent = `₹${exp.toLocaleString("en-IN")}`;
  updateCashflowChart(inc, exp);
  updateCategoryChart(exp);
}

function updateCashflowChart(inc, exp) {
  if (!charts.cashflow) return;
  const surplus = Math.max(500, inc - exp);
  charts.cashflow.data.datasets[0].data = [inc, exp, surplus];
  charts.cashflow.update();
}

function updateCategoryChart(totalExpense) {
  if (!charts.category) return;
  const rent = Math.round(totalExpense * 0.42);
  const groceries = Math.round(totalExpense * 0.30);
  const bills = Math.round(totalExpense * 0.10);
  const lifestyle = Math.max(0, totalExpense - rent - groceries - bills);
  charts.category.data.datasets[0].data = [rent, groceries, bills, lifestyle];
  charts.category.update();
}

function updateRiskRadar(q1, q2, q3) {
  if (!charts.riskRadar) return;
  charts.riskRadar.data.datasets[0].data = [
    Math.min(5, q1 * 1.6),
    Math.min(5, q2 * 1.6),
    Math.min(5, q3 * 1.6),
    4
  ];
  charts.riskRadar.update();
}

function updateAllocationChart(risk) {
  if (!charts.allocation) return;
  let data = [65, 20, 15];
  if (risk === "Conservative-Balanced") data = [50, 30, 20];
  if (risk === "Balanced") data = [35, 45, 20];
  charts.allocation.data.datasets[0].data = data;
  charts.allocation.update();
}

/* ========== SIP MATH ========== */
function calculateFutureValue(monthly, annualRate, years) {
  const r = annualRate / 100 / 12;
  const n = years * 12;
  let fv = 0;
  for (let i = 0; i < n; i++) fv = (fv + monthly) * (1 + r);
  return Math.round(fv);
}

function updateSipProjection() {
  const monthly = Number(sipAmountSlider.value);
  const rate = Number(expectedReturnSlider.value);
  const years = Number(yearsSlider.value);

  sipAmountVal.textContent = `₹${monthly.toLocaleString("en-IN")}`;
  returnVal.textContent = `${rate}%`;
  yearsVal.textContent = years === 1 ? "1 year" : `${years} years`;

  const invested = monthly * 12 * years;
  const projected = calculateFutureValue(monthly, rate, years);

  $("projectionVal").textContent = `₹${projected.toLocaleString("en-IN")}`;
  $("investedVal").textContent = `₹${invested.toLocaleString("en-IN")}`;

  if (!charts.sip) return;

  const labels = [];
  const investedData = [];
  const projectedData = [];

  for (let y = 1; y <= years; y++) {
    labels.push(`Y${y}`);
    investedData.push(monthly * 12 * y);
    projectedData.push(calculateFutureValue(monthly, rate, y));
  }

  charts.sip.data.labels = labels;
  charts.sip.data.datasets[0].data = investedData;
  charts.sip.data.datasets[1].data = projectedData;
  charts.sip.update();
}

/* ========== CHART INIT ========== */
function initCharts() {
  if (!chartReady()) {
    console.warn("Chart.js not loaded. Charts disabled.");
    return;
  }

  Chart.defaults.color = "#9ca3af";
  Chart.defaults.borderColor = "#243044";
  Chart.defaults.font.family = "Segoe UI";

  const grid = { color: "#243044" };

  const cf = $("cashflowChart");
  if (cf) {
    charts.cashflow = new Chart(cf, {
      type: "bar",
      data: {
        labels: ["Income", "Expenses", "Safe Surplus"],
        datasets: [{
          label: "₹",
          data: [24500, 22100, 1200],
          backgroundColor: ["#10b981", "#f59e0b", "#00baf2"],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { grid: { display: false } }, y: { grid } }
      }
    });
  }

  const cat = $("categoryChart");
  if (cat) {
    charts.category = new Chart(cat, {
      type: "doughnut",
      data: {
        labels: ["Rent & Utilities", "Groceries", "Bills", "Lifestyle"],
        datasets: [{
          data: [9200, 6800, 2300, 3800],
          backgroundColor: ["#00baf2", "#10b981", "#f59e0b", "#8b5cf6"],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "62%",
        plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 10 } } } }
      }
    });
  }

  const rr = $("riskRadarChart");
  if (rr) {
    charts.riskRadar = new Chart(rr, {
      type: "radar",
      data: {
        labels: ["Volatility Comfort", "Time Horizon", "Experience", "Emergency Buffer"],
        datasets: [{
          label: "Risk Profile",
          data: [3.2, 3.2, 1.6, 4],
          backgroundColor: "rgba(0, 186, 242, 0.25)",
          borderColor: "#00baf2",
          pointBackgroundColor: "#00baf2"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          r: {
            min: 0, max: 5,
            ticks: { display: false },
            grid: { color: "#243044" },
            angleLines: { color: "#243044" },
            pointLabels: { color: "#9ca3af", font: { size: 10 } }
          }
        }
      }
    });
  }

  const alloc = $("allocationChart");
  if (alloc) {
    charts.allocation = new Chart(alloc, {
      type: "doughnut",
      data: {
        labels: ["Debt / Liquid", "Index Equity", "Gold / Hybrid"],
        datasets: [{
          data: [65, 20, 15],
          backgroundColor: ["#00baf2", "#10b981", "#f59e0b"],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "62%",
        plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 10 } } } }
      }
    });
  }

  const sip = $("sipChart");
  if (sip) {
    charts.sip = new Chart(sip, {
      type: "line",
      data: {
        labels: ["Y1"],
        datasets: [
          { label: "Invested", data: [1200], borderColor: "#9ca3af", backgroundColor: "rgba(156, 163, 175, 0.15)", tension: 0.35, fill: true },
          { label: "Projected", data: [1256], borderColor: "#00baf2", backgroundColor: "rgba(0, 186, 242, 0.18)", tension: 0.35, fill: true }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } } },
        scales: { x: { grid: { display: false } }, y: { grid } }
      }
    });
  }

  const pilot = $("pilotChart");
  if (pilot) {
    charts.pilot = new Chart(pilot, {
      type: "bar",
      data: {
        labels: ["AI-Guided", "Standard"],
        datasets: [{
          data: [64, 18],
          backgroundColor: ["#00baf2", "#64748b"],
          borderRadius: 8
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { max: 100, grid }, y: { grid: { display: false } } }
      }
    });
  }
}

/* ========== SPEECH + SOUND ========== */
function speak(text, lang) {
  if (!("speechSynthesis" in window)) {
    showToast("Voice not supported in this browser");
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === "hindi" ? "hi-IN" : "en-IN";
    utter.rate = 0.95;
    utter.pitch = 1;
    window.speechSynthesis.speak(utter);
    const vs = $("voiceStatus");
    if (vs) vs.textContent = "Speaking...";
    utter.onend = () => {
      if (vs) vs.textContent = "Voice ready";
    };
  } catch (e) {
    console.warn("Speech error:", e);
  }
}

function playSuccessSound() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.11 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.11);
      osc.stop(ctx.currentTime + i * 0.11 + 0.35);
    });
  } catch (e) {
    console.warn("Sound error:", e);
  }
}

function showToast(msg) {
  const t = $("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}

/* ========== VOICE INPUT ========== */
function startVoiceInput() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showToast("Voice input not supported in this browser");
    return;
  }

  try {
    const rec = new SpeechRecognition();
    rec.lang = currentLang === "hindi" ? "hi-IN" : "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    const vs = $("voiceStatus");
    if (vs) vs.textContent = "Listening...";
    rec.start();

    rec.onresult = (event) => {
      const text = event.results[0][0].transcript.toLowerCase();
      if (vs) vs.textContent = `Heard: ${text}`;

      let key = "risk";
      if (text.includes("fd") || text.includes("fixed deposit") || text.includes("एफडी")) key = "fd";
      else if (text.includes("100") || text.includes("hundred") || text.includes("सौ")) key = "100";
      else if (text.includes("inflation") || text.includes("महंगाई")) key = "inflation";
      else if (text.includes("withdraw") || text.includes("exit") || text.includes("निकाल")) key = "withdraw";
      else if (text.includes("tax") || text.includes("टैक्स")) key = "tax";

      const chip = document.querySelector(`.chip[data-chip="${key}"]`);
      if (chip) chip.click();
    };

    rec.onerror = () => {
      if (vs) vs.textContent = "Voice error";
    };

    rec.onend = () => {
      if (vs && vs.textContent === "Listening...") vs.textContent = "Voice ready";
    };
  } catch (e) {
    showToast("Voice input failed");
    console.warn(e);
  }
}

/* ========== FUND LIBRARY ========== */
function renderFunds() {
  const catEl = $("filterCategory");
  const riskEl = $("filterRisk");
  const sortEl = $("sortFunds");
  const grid = $("fundGrid");
  if (!catEl || !riskEl || !sortEl || !grid) return;

  const cat = catEl.value;
  const risk = riskEl.value;
  const sort = sortEl.value;

  const labels = currentLang === "hindi"
    ? { minSip: "न्यूनतम SIP", view: "चार्ट देखें", invest: "निवेश करें", risk: "जोखिम" }
    : { minSip: "Min SIP", view: "View Chart", invest: "Invest", risk: "Risk" };

  let list = fundLibrary.filter(f => {
    return (cat === "all" || f.category === cat) && (risk === "all" || f.risk === risk);
  });

  list.sort((a, b) => {
    if (sort === "rating") return b.rating - a.rating;
    if (sort === "minSIP") return a.minSIP - b.minSIP;
    return (b[sort] || 0) - (a[sort] || 0);
  });

  grid.innerHTML = "";

  if (list.length === 0) {
    grid.innerHTML = `<p class="small-note">No funds match the filters.</p>`;
    return;
  }

  list.forEach(f => {
    const riskClass = f.risk.toLowerCase();
    const card = document.createElement("div");
    card.className = "fund-card";
    card.innerHTML = `
      <h4>${f.name}</h4>
      <div class="fund-tags">
        <span class="tag">${f.category}</span>
        <span class="tag ${riskClass}">${f.risk} ${labels.risk}</span>
        <span class="tag">★ ${f.rating}</span>
      </div>
      <div class="fund-returns">
        <div>1Y<strong>${f.ret1}%</strong></div>
        <div>3Y<strong>${f.ret3}%</strong></div>
        <div>5Y<strong>${f.ret5}%</strong></div>
      </div>
      <div class="small-note">${labels.minSip} ₹${f.minSIP} • NAV ₹${f.nav.toLocaleString("en-IN")}</div>
      <div class="fund-actions">
        <button class="btn secondary small" data-view="${f.id}">${labels.view}</button>
        <button class="btn primary small" data-invest="${f.id}">${labels.invest}</button>
      </div>
    `;
    grid.appendChild(card);
  });

  grid.querySelectorAll("[data-view]").forEach(btn => {
    btn.addEventListener("click", () => openFundModal(btn.dataset.view));
  });

  grid.querySelectorAll("[data-invest]").forEach(btn => {
    btn.addEventListener("click", () => openFundModal(btn.dataset.invest, true));
  });
}

function openFundModal(fundId, focusInvest) {
  focusInvest = !!focusInvest;
  activeFund = fundLibrary.find(f => f.id === fundId);
  if (!activeFund) return;

  $("fundModalName").textContent = activeFund.name;
  $("fundModalMeta").innerHTML = `
    <span class="tag">${activeFund.category}</span>
    <span class="tag ${activeFund.risk.toLowerCase()}">${activeFund.risk} Risk</span>
    <span class="tag">1Y ${activeFund.ret1}%</span>
    <span class="tag">3Y ${activeFund.ret3}%</span>
    <span class="tag">NAV ₹${activeFund.nav.toLocaleString("en-IN")}</span>
  `;
  $("fundModalDesc").textContent = activeFund.desc;

  const amtInput = $("investAmount");
  amtInput.value = activeFund.minSIP;
  amtInput.min = activeFund.minSIP;

  $("fundModal").classList.remove("hidden");

  if (chartReady()) {
    const ctx = $("fundModalChart");
    if (modalChart) {
      try { modalChart.destroy(); } catch (e) {}
      modalChart = null;
    }

    const labels = [];
    const data = [];
    let nav = activeFund.nav * 0.82;
    for (let i = 0; i < 24; i++) {
      labels.push(`M${i + 1}`);
      nav = nav * (1 + (Math.random() - 0.45) * 0.045);
      data.push(Number(nav.toFixed(2)));
    }

    try {
      modalChart = new Chart(ctx, {
        type: "line",
        data: {
          labels,
          datasets: [{
            label: "Simulated NAV",
            data,
            borderColor: "#00baf2",
            backgroundColor: "rgba(0, 186, 242, 0.15)",
            fill: true,
            tension: 0.35,
            pointRadius: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { x: { grid: { display: false } }, y: { grid: { color: "#243044" } } }
        }
      });
    } catch (e) {
      console.warn("Fund chart error:", e);
    }
  }

  if (focusInvest) amtInput.focus();
}

function closeFundModal() {
  $("fundModal").classList.add("hidden");
  if (modalChart) {
    try { modalChart.destroy(); } catch (e) {}
    modalChart = null;
  }
}

/* ========== PAYMENT ========== */
function startPayment(detail, callback) {
  pendingInvestment = { detail, callback };
  const overlay = $("paymentOverlay");
  const spinner = $("paymentSpinner");
  const processing = $("paymentProcessing");
  const success = $("paymentSuccess");

  overlay.classList.remove("hidden");
  spinner.classList.remove("hidden");
  processing.classList.remove("hidden");
  success.classList.add("hidden");

  setTimeout(() => {
    spinner.classList.add("hidden");
    processing.classList.add("hidden");
    success.classList.remove("hidden");

    $("paymentDetail").textContent = detail;
    playSuccessSound();
    speak(currentLang === "hindi" ? "भुगतान सफल" : "Payment successful", currentLang);
  }, 1400);
}

function completePayment() {
  $("paymentOverlay").classList.add("hidden");
  if (pendingInvestment && typeof pendingInvestment.callback === "function") {
    try { pendingInvestment.callback(); } catch (e) { console.warn(e); }
  }
  pendingInvestment = null;
}

/* ========== PORTFOLIO ========== */
function addToPortfolio(fund, amount) {
  if (!fund) return;
  const units = amount / fund.nav;
  portfolio.push({
    fundId: fund.id,
    fundName: fund.name,
    amount,
    units,
    buyNav: fund.nav,
    date: new Date().toISOString()
  });
  storage.set("fi_portfolio", JSON.stringify(portfolio));
  renderPortfolio();
  showToast("Investment added to portfolio");
}

function getLiveNav(fundId) {
  const live = liveMarketData.find(f => f.id === fundId);
  if (live) return live.nav;
  const staticFund = fundLibrary.find(f => f.id === fundId);
  return staticFund ? staticFund.nav : 0;
}

function renderPortfolio() {
  const totalInvested = portfolio.reduce((s, p) => s + p.amount, 0);
  let currentValue = 0;
  portfolio.forEach(p => {
    currentValue += p.units * getLiveNav(p.fundId);
  });
  const pnl = currentValue - totalInvested;

  const pi = $("portInvested");
  const pc = $("portCurrent");
  const pp = $("portPnl");
  if (pi) pi.textContent = `₹${totalInvested.toLocaleString("en-IN")}`;
  if (pc) pc.textContent = `₹${Math.round(currentValue).toLocaleString("en-IN")}`;
  if (pp) {
    pp.textContent = `${pnl >= 0 ? "+" : ""}₹${Math.round(Math.abs(pnl)).toLocaleString("en-IN")}`;
    pp.style.color = pnl >= 0 ? "#6ee7b7" : "#fca5a5";
  }

  const holdings = $("holdingsList");
  if (holdings) {
    if (portfolio.length === 0) {
      holdings.innerHTML = `<p class="small-note">No investments yet. Go to Fund Library and invest.</p>`;
    } else {
      holdings.innerHTML = "";
      portfolio.slice().reverse().forEach(p => {
        const nav = getLiveNav(p.fundId);
        const val = p.units * nav;
        const pnlOne = val - p.amount;
        holdings.innerHTML += `
          <div class="holding-item">
            <div class="holding-top">
              <strong>${p.fundName}</strong>
              <span class="${pnlOne >= 0 ? "pnl-up" : "pnl-down"}">${pnlOne >= 0 ? "+" : ""}₹${Math.round(Math.abs(pnlOne)).toLocaleString("en-IN")}</span>
            </div>
            <div class="small-note">Invested ₹${p.amount.toLocaleString("en-IN")} • Value ₹${Math.round(val).toLocaleString("en-IN")}</div>
          </div>
        `;
      });
    }
  }

  if (!chartReady()) return;

  const pctx = $("portfolioChart");
  if (!pctx) return;

  if (!charts.portfolio) {
    try {
      charts.portfolio = new Chart(pctx, {
        type: "doughnut",
        data: {
          labels: [],
          datasets: [{ data: [], backgroundColor: ["#00baf2", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444"], borderWidth: 0 }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "62%",
          plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 10 } } } }
        }
      });
    } catch (e) {
      console.warn("Portfolio chart error:", e);
      return;
    }
  }

  const byFund = {};
  portfolio.forEach(p => {
    byFund[p.fundName] = (byFund[p.fundName] || 0) + p.units * getLiveNav(p.fundId);
  });

  charts.portfolio.data.labels = Object.keys(byFund);
  charts.portfolio.data.datasets[0].data = Object.values(byFund);
  charts.portfolio.update();
}

/* ========== LIVE MARKET ========== */
let liveHistory = [];

function startLiveChart() {
  if (!chartReady()) return;
  if (liveTimer) return;

  liveHistory = [];
  let price = 18000;
  for (let i = 0; i < 40; i++) {
    price = Math.max(1000, price + (Math.random() - 0.48) * 70);
    liveHistory.push(Number(price.toFixed(2)));
  }

  const ctx = $("liveChart");
  if (!ctx) return;

  if (charts.live) {
    try { charts.live.destroy(); } catch (e) {}
    charts.live = null;
  }

  try {
    charts.live = new Chart(ctx, {
      type: "line",
      data: {
        labels: liveHistory.map((_, i) => i),
        datasets: [
          {
            label: "NIFTY 50",
            data: liveHistory.slice(),
            borderColor: "#00baf2",
            backgroundColor: "rgba(0, 186, 242, 0.15)",
            fill: true,
            tension: 0.25,
            pointRadius: 0,
            borderWidth: 2
          },
          {
            label: "Moving Avg",
            data: liveHistory.slice(),
            borderColor: "#f59e0b",
            backgroundColor: "transparent",
            tension: 0.4,
            pointRadius: 0,
            borderWidth: 1.5,
            borderDash: [5, 4]
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: "index" },
        plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } } },
        scales: {
          x: { grid: { display: false }, ticks: { display: false } },
          y: { grid: { color: "#243044" }, ticks: { color: "#9ca3af" } }
        }
      }
    });
  } catch (e) {
    console.warn("Live chart error:", e);
    return;
  }

  liveTimer = setInterval(updateLiveCandle, 1200);
  updateMarketStats();
}

function updateLiveCandle() {
  if (!charts.live) return;
  if (liveHistory.length === 0) return;

  const last = liveHistory[liveHistory.length - 1];
  const next = Math.max(1000, last + (Math.random() - 0.48) * 60);
  liveHistory.push(Number(next.toFixed(2)));
  if (liveHistory.length > 60) liveHistory.shift();

  const ma = [];
  for (let i = 0; i < liveHistory.length; i++) {
    const start = Math.max(0, i - 4);
    const slice = liveHistory.slice(start, i + 1);
    const avg = slice.reduce((a, b) => a + b, 0) / slice.length;
    ma.push(Number(avg.toFixed(2)));
  }

  charts.live.data.labels = liveHistory.map((_, i) => i);
  charts.live.data.datasets[0].data = liveHistory.slice();
  charts.live.data.datasets[1].data = ma;
  charts.live.update("none");

  updateMarketStats();
}

function updateMarketStats() {
  if (liveHistory.length === 0) return;
  const last = liveHistory[liveHistory.length - 1];
  const first = liveHistory[0];
  const high = Math.max(...liveHistory);
  const low = Math.min(...liveHistory);
  const changePct = ((last - first) / first) * 100;

  const mi = $("marketIndexVal");
  const mc = $("marketChangeVal");
  const mh = $("marketHighVal");
  const ml = $("marketLowVal");

  if (mi) mi.textContent = last.toFixed(2);
  if (mc) {
    mc.textContent = `${changePct >= 0 ? "+" : ""}${changePct.toFixed(2)}%`;
    mc.style.color = changePct >= 0 ? "#6ee7b7" : "#fca5a5";
  }
  if (mh) mh.textContent = high.toFixed(2);
  if (ml) ml.textContent = low.toFixed(2);
}

/* ========== TICKER ========== */
function startTicker() {
  renderTicker();
  tickerTimer = setInterval(() => {
    liveMarketData.forEach(f => {
      f.prevNav = f.nav;
      f.nav = Math.max(1, f.nav * (1 + (Math.random() - 0.49) * 0.012));
      f.changePct = ((f.nav - f.prevNav) / f.prevNav) * 100;
    });
    renderTicker();
    renderWatchlist();
    const portTab = $("tab-portfolio");
    if (portTab && portTab.classList.contains("active")) renderPortfolio();
  }, 2000);
}

function renderTicker() {
  const track = $("tickerTrack");
  if (!track) return;

  const items = liveMarketData.map(f => {
    const up = f.changePct >= 0;
    return `<span class="ticker-item">${f.name.split(" ")[0]} ₹${f.nav.toFixed(2)} <span class="${up ? "up" : "down"}">${up ? "▲" : "▼"} ${Math.abs(f.changePct).toFixed(2)}%</span></span>`;
  }).join("");

  track.innerHTML = items + items;
}

function renderWatchlist() {
  const wl = $("watchlist");
  if (!wl) return;

  wl.innerHTML = liveMarketData.slice(0, 8).map(f => {
    const up = f.changePct >= 0;
    return `
      <div class="watch-item">
        <span>${f.name}</span>
        <span>₹${f.nav.toFixed(2)} <strong class="${up ? "up" : "down"}">${up ? "▲" : "▼"} ${Math.abs(f.changePct).toFixed(2)}%</strong></span>
      </div>
    `;
  }).join("");
}

/* ========== AI ENGINE ========== */
function runAIEngine() {
  const inc = Number(incomeSlider.value);
  const exp = Number(expenseSlider.value);
  const rawSurplus = Math.max(500, inc - exp);
  calculatedSurplus = Math.max(500, Math.round((rawSurplus * 0.4) / 100) * 100);

  const q1 = Number($("riskQ1").value);
  const q2 = Number($("riskQ2").value);
  const q3 = Number($("riskQ3").value);
  const totalScore = q1 + q2 + q3;

  if (totalScore <= 4) calculatedRisk = "Conservative";
  else if (totalScore <= 6) calculatedRisk = "Conservative-Balanced";
  else calculatedRisk = "Balanced";

  let product = "Low-Volatility Debt + Index Hybrid Micro-SIP";
  if (calculatedRisk === "Balanced") product = "Diversified Large-Cap Index Micro-SIP";

  $("engineSurplus").textContent = `₹${calculatedSurplus.toLocaleString("en-IN")}/mo`;
  $("engineRisk").textContent = calculatedRisk;
  $("engineProduct").textContent = product;
  $("engineNudge").textContent = "Scheduled";
  $("productDesc").textContent = `${product} (SEBI-regulated Paytm Money route)`;

  updateRiskRadar(q1, q2, q3);
  updateAllocationChart(calculatedRisk);
  setNudgeText();
  goToStep(3);
}

/* ========== GOAL PLANNER ========== */
function calculateGoalSIP() {
  const target = Number($("goalAmount").value);
  const years = Number($("goalYears").value);
  const rate = Number($("goalReturn").value);

  const i = rate / 1200;
  const n = years * 12;
  let monthly = 0;

  if (i === 0) monthly = target / n;
  else monthly = (target * i) / ((Math.pow(1 + i, n) - 1) * (1 + i));

  const result = $("goalResult");
  if (!result) return;

  result.textContent = currentLang === "hindi"
    ? `लक्ष्य ₹${target.toLocaleString("en-IN")} के लिए लगभग ₹${Math.ceil(monthly).toLocaleString("en-IN")} प्रति माह निवेश करना होगा।`
    : `To reach ₹${target.toLocaleString("en-IN")}, you need approximately ₹${Math.ceil(monthly).toLocaleString("en-IN")} per month.`;
}

/* ========== INIT ========== */
document.addEventListener("DOMContentLoaded", () => {
  try {
    initCharts();
    updateSliders();
    updateSipProjection();

    document.querySelectorAll(".lang-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.lang === currentLang);
    });
    applyLanguage(currentLang);

    renderFunds();
    renderPortfolio();
    startTicker();

    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll(".step").forEach(s => {
      s.addEventListener("click", () => goToStep(Number(s.dataset.step)));
    });

    $("btnGoStep2").addEventListener("click", () => goToStep(2));
    $("btnBackStep1").addEventListener("click", () => goToStep(1));
    $("btnBackStep2").addEventListener("click", () => goToStep(2));
    $("btnRunAI").addEventListener("click", runAIEngine);
    $("btnGoStep4").addEventListener("click", () => goToStep(4));

    incomeSlider.addEventListener("input", updateSliders);
    expenseSlider.addEventListener("input", updateSliders);

    sipAmountSlider.addEventListener("input", () => {
      selectedTicket = Number(sipAmountSlider.value);
      document.querySelectorAll(".ticket-btn").forEach(b => {
        b.classList.toggle("active", Number(b.dataset.amt) === selectedTicket);
      });
      updateSipProjection();
    });

    expectedReturnSlider.addEventListener("input", updateSipProjection);
    yearsSlider.addEventListener("input", updateSipProjection);

    document.querySelectorAll(".ticket-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const amt = Number(btn.dataset.amt);
        selectedTicket = amt;
        sipAmountSlider.value = amt;
        document.querySelectorAll(".ticket-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        updateSipProjection();
      });
    });

    $("btnCalcGoal").addEventListener("click", calculateGoalSIP);

    $("btnConfirmSIP").addEventListener("click", () => {
      const amount = Number(sipAmountSlider.value);
      const detail = currentLang === "hindi"
        ? `₹${amount} मासिक माइक्रो-SIP सक्रिय।`
        : `₹${amount} monthly Micro-SIP activated.`;

      startPayment(detail, () => {
        $("successPanel").classList.remove("hidden");
        setReceiptText();
        $("engineNudge").textContent = "Day-30 Scheduled";

        const fund = fundLibrary.find(f => f.category === "Hybrid") || fundLibrary[0];
        addToPortfolio(fund, amount);
      });
    });

    $("btnDay30").addEventListener("click", () => {
      $("day30Result").classList.remove("hidden");
      setDay30Text();
      $("engineNudge").textContent = "Day-30 Nudge Sent";
    });

    const chipResponses = {
      risk: {
        english: "Your risk score is Conservative, so AI recommends only diversified low-volatility products. Your 3-month emergency fund stays untouched in FD.",
        hindi: "आपका जोखिम स्कोर Conservative है, इसलिए AI केवल विविध लो-वोलैटिलिटी उत्पाद सुझाता है। आपका 3 महीने का आपातकालीन फंड FD में सुरक्षित रहता है।"
      },
      fd: {
        english: "FD gives fixed returns, but post-inflation real growth is lower. A micro-SIP lets you learn market-linked growth with small amounts and no lock-in.",
        hindi: "FD में निश्चित रिटर्न होता है, लेकिन महंगाई के बाद वास्तविक वृद्धि कम हो जाती है। माइक्रो-SIP से आप छोटी राशि से बिना लॉक-इन के सीख सकते हैं।"
      },
      "100": {
        english: "Starting with ₹100 is not about big profits. It is about breaking market fear. Once comfortable, the AI nudge engine can scale you up smoothly.",
        hindi: "₹100 से शुरू करने का उद्देश्य बड़ा मुनाफा नहीं, बल्कि बाजार का डर तोड़ना है। सहज होने पर AI नज इंजन आपको धीरे-धीरे आगे बढ़ाता है।"
      },
      inflation: {
        english: "Inflation reduces the real value of idle cash. A small diversified SIP can help your savings aim to beat inflation over the long term.",
        hindi: "महंगाई नकद की वास्तविक कीमत कम करती है। छोटा विविध SIP लंबी अवधि में महंगाई से बेहतर बढ़ने का प्रयास कर सकता है।"
      },
      withdraw: {
        english: "Most open-ended mutual fund schemes allow redemption, but short-term exits may have exit loads or tax impact. AI always shows this clearly before investing.",
        hindi: "अधिकांश ओपन-एंडेड म्यूचुअल फंड स्कीम में निकासी संभव है, लेकिन छोटी अवधि में एक्जिट लोड या टैक्स प्रभाव हो सकता है। AI निवेश से पहले इसे स्पष्ट दिखाता है।"
      },
      tax: {
        english: "Tax rules depend on the product and holding period. This demo is educational only and does not provide tax advice.",
        hindi: "टैक्स नियम उत्पाद और होल्डिंग अवधि पर निर्भर करते हैं। यह डेमो केवल शैक्षिक है और टैक्स सलाह नहीं देता।"
      }
    };

    document.querySelectorAll(".chip").forEach(chip => {
      chip.addEventListener("click", () => {
        const key = chip.dataset.chip;
        const resp = (chipResponses[key] && chipResponses[key][currentLang]) || chipResponses[key].english;
        $("aiChatResponse").innerHTML = `<strong>AI Copilot:</strong> ${resp}`;
      });
    });

    document.querySelectorAll(".lang-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".lang-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        applyLanguage(btn.dataset.lang);
      });
    });

    $("btnSpeakNudge").addEventListener("click", () => {
      speak($("nudgeText").textContent, currentLang);
    });
    $("btnSpeakNudgeSide").addEventListener("click", () => {
      speak($("nudgeText").textContent, currentLang);
    });

    $("btnVoiceAsk").addEventListener("click", startVoiceInput);
    $("btnVoiceAskSide").addEventListener("click", startVoiceInput);

    $("btnSpeakMarket").addEventListener("click", () => {
      const idx = $("marketIndexVal").textContent;
      const ch = $("marketChangeVal").textContent;
      const text = currentLang === "hindi"
        ? `निफ्टी इंडेक्स ${idx} पर है, बदलाव ${ch}।`
        : `NIFTY index is at ${idx}, change ${ch}.`;
      speak(text, currentLang);
    });

    $("btnResetDemo").addEventListener("click", () => {
      storage.remove("fi_portfolio");
      storage.remove("fi_lang");
      location.reload();
    });

    $("btnCloseFundModal").addEventListener("click", closeFundModal);

    $("btnInvestFromModal").addEventListener("click", () => {
      if (!activeFund) return;
      const amount = Number($("investAmount").value);
      if (!amount || amount < activeFund.minSIP) {
        showToast(`Minimum investment is ₹${activeFund.minSIP}`);
        return;
      }

      const detail = currentLang === "hindi"
        ? `${activeFund.name} में ₹${amount.toLocaleString("en-IN")} का निवेश सफल।`
        : `₹${amount.toLocaleString("en-IN")} invested in ${activeFund.name}.`;

      const fundCopy = activeFund;
      closeFundModal();
      startPayment(detail, () => {
        addToPortfolio(fundCopy, amount);
      });
    });

    $("btnClosePayment").addEventListener("click", completePayment);

    $("filterCategory").addEventListener("change", renderFunds);
    $("filterRisk").addEventListener("change", renderFunds);
    $("sortFunds").addEventListener("change", renderFunds);

    window.addEventListener("resize", () => {
      setTimeout(resizeAllCharts, 100);
    });

  } catch (e) {
    console.error("Init error:", e);
    showToast("Init error: " + e.message);
  }
});