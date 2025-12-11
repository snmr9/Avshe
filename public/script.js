// ----------------------
// وظائف عامة للصوت
// ----------------------

const statusEl = () => document.getElementById("status");

const speak = (text) => {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ar-SA";

  const trySetMaleArabic = () => {
    const voices = speechSynthesis.getVoices();
    for (let v of voices) {
      if ((/arabic|arab/gi).test(v.name) || v.lang.startsWith("ar")) {
        u.voice = v;
        break;
      }
    }
  };

  if (speechSynthesis.getVoices().length === 0) {
    speechSynthesis.onvoiceschanged = trySetMaleArabic;
  } else {
    trySetMaleArabic();
  }

  speechSynthesis.cancel();
  speechSynthesis.speak(u);
};

function recordVoiceOnce() {
  return new Promise((resolve, reject) => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      reject(new Error("متصفحك لا يدعم التعرف على الصوت. استخدمي Chrome/Edge."));
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Recognition();
    rec.lang = "ar-SA";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (e) => resolve(e.results[0][0].transcript);
    rec.onerror = (e) => reject(e);
    rec.onnomatch = () => reject(new Error("لم أفهم الكلام"));

    rec.start();
  });
}

// ----------------------
// صفحة تسجيل الدخول (index)
// ----------------------

async function loginVoice() {
  try {
    statusEl().innerText = "استمع... قل رقم الهوية";
    speak("الرجاء قول رقم الهوية الآن");
    const id = await recordVoiceOnce();
    document.getElementById("usernameInput").value = id;

    statusEl().innerText = "استمع... قل الرقم السري";
    speak("الرجاء قول الرقم السري الآن");
    const pass = await recordVoiceOnce();
    document.getElementById("passwordInput").value = pass;

    speak("جاري التحقق من البيانات، سيتم تحويلك لصفحة رمز التحقق");
    setTimeout(() => {
      window.location.href = "/verify.html";
    }, 900);
  } catch (err) {
    alert("خطأ: " + err.message);
  }
}

// ----------------------
// صفحة رمز التحقق (verify)
// ----------------------

async function codeVoice() {
  try {
    statusEl().innerText = "استمع... قل رمز التحقق";
    speak("تم إرسال رمز التحقق إلى هاتفك، الرجاء قول الرمز الآن");
    const code = await recordVoiceOnce();
    document.getElementById("codeInput").value = code;

    speak("تم استلام الرمز، سيتم توجيهك للصفحة الرئيسية للخدمات");
    setTimeout(() => {
      window.location.href = "/services.html";
    }, 800);
  } catch (err) {
    alert("خطأ: " + err.message);
  }
}

// ----------------------
// صفحة الخدمات (services)
// ----------------------

async function serviceVoice() {
  try {
    speak("ما هي الخدمة التي تريدين تنفيذها؟");
    statusEl().innerText = "استمع... قولي اسم الخدمة";

    const service = await recordVoiceOnce();
    document.getElementById("serviceInput").value = service;

    // 🔵 اذا قالت تجديد رخصة → نرسلها لصفحة خاصة
    if (/جدد|تجديد.*رخص/i.test(service)) {
      speak("سيتم توجيهك إلى صفحة تجديد رخصة القيادة الآن");
      setTimeout(() => {
        window.location.href = "/renew.html";
      }, 900);
      return;
    }

    // خدمات أخرى (محاكاة)
    speak("تم إرسال طلب الخدمة بنجاح");
    alert("تم تنفيذ الخدمة (محاكاة): " + service);
  } catch (err) {
    alert("خطأ: " + err.message);
  }
}

// ----------------------
// صفحة تجديد الرخصة الجديدة (renew)
// ----------------------

async function renewVoiceFlow() {
  try {
    speak("الرجاء قول رقم الرخصة الآن");
    statusEl().innerText = "استمع... رقم الرخصة";
    const lic = await recordVoiceOnce();
    document.getElementById("licenseInput").value = lic;

    speak("كم سنة تريدين تجديد الرخصة؟");
    statusEl().innerText = "استمع... عدد السنوات";
    const yrs = await recordVoiceOnce();
    document.getElementById("yearsInput").value = yrs;

    speak("جاري تنفيذ عملية التجديد");
    setTimeout(() => {
      window.location.href = "/done.html";
    }, 1200);
  } catch (err) {
    alert("خطأ: " + err.message);
  }
}

// ----------------------
// صفحة النجاح (done)
// ----------------------

function donePageVoice() {
  speak("تم تجديد الرخصة بنجاح. شكراً لاستخدامك خدمة أبشر.");
}

// ----------------------
// تشغيل الأزرار حسب الصفحة
// ----------------------

document.addEventListener("DOMContentLoaded", () => {
  // login
  const vLogin = document.getElementById("voiceLogin");
  if (vLogin) vLogin.onclick = loginVoice;

  // verify
  const vCode = document.getElementById("voiceCode");
  if (vCode) vCode.onclick = codeVoice;

  // services
  const vService = document.getElementById("voiceService");
  if (vService) vService.onclick = serviceVoice;

  // renew
  const renewBtn = document.getElementById("renewVoice");
  if (renewBtn) renewBtn.onclick = renewVoiceFlow;

  // done
  const msg = document.getElementById("msg");
  if (msg) donePageVoice();
});// ----------------------
// وظائف عامة للصوت
// ----------------------

const statusEl = () => document.getElementById("status");

const speak = (text) => {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ar-SA";

  const trySetMaleArabic = () => {
    const voices = speechSynthesis.getVoices();
    for (let v of voices) {
      if ((/arabic|arab/gi).test(v.name) || v.lang.startsWith("ar")) {
        u.voice = v;
        break;
      }
    }
  };

  if (speechSynthesis.getVoices().length === 0) {
    speechSynthesis.onvoiceschanged = trySetMaleArabic;
  } else {
    trySetMaleArabic();
  }

  speechSynthesis.cancel();
  speechSynthesis.speak(u);
};

function recordVoiceOnce() {
  return new Promise((resolve, reject) => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      reject(new Error("متصفحك لا يدعم التعرف على الصوت. استخدمي Chrome/Edge."));
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Recognition();
    rec.lang = "ar-SA";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (e) => resolve(e.results[0][0].transcript);
    rec.onerror = (e) => reject(e);
    rec.onnomatch = () => reject(new Error("لم أفهم الكلام"));

    rec.start();
  });
}

// ----------------------
// صفحة تسجيل الدخول (index)
// ----------------------

async function loginVoice() {
  try {
    statusEl().innerText = "استمع... قل رقم الهوية";
    speak("الرجاء قول رقم الهوية الآن");
    const id = await recordVoiceOnce();
    document.getElementById("usernameInput").value = id;

    statusEl().innerText = "استمع... قل الرقم السري";
    speak("الرجاء قول الرقم السري الآن");
    const pass = await recordVoiceOnce();
    document.getElementById("passwordInput").value = pass;

    speak("جاري التحقق من البيانات، سيتم تحويلك لصفحة رمز التحقق");
    setTimeout(() => {
      window.location.href = "/verify.html";
    }, 900);
  } catch (err) {
    alert("خطأ: " + err.message);
  }
}

// ----------------------
// صفحة رمز التحقق (verify)
// ----------------------

async function codeVoice() {
  try {
    statusEl().innerText = "استمع... قل رمز التحقق";
    speak("تم إرسال رمز التحقق إلى هاتفك، الرجاء قول الرمز الآن");
    const code = await recordVoiceOnce();
    document.getElementById("codeInput").value = code;

    speak("تم استلام الرمز، سيتم توجيهك للصفحة الرئيسية للخدمات");
    setTimeout(() => {
      window.location.href = "/services.html";
    }, 800);
  } catch (err) {
    alert("خطأ: " + err.message);
  }
}

// ----------------------
// صفحة الخدمات (services)
// ----------------------

async function serviceVoice() {
  try {
    speak("ما هي الخدمة التي تريدين تنفيذها؟");
    statusEl().innerText = "استمع... قولي اسم الخدمة";

    const service = await recordVoiceOnce();
    document.getElementById("serviceInput").value = service;

    // 🔵 اذا قالت تجديد رخصة → نرسلها لصفحة خاصة
    if (/جدد|تجديد.*رخص/i.test(service)) {
      speak("سيتم توجيهك إلى صفحة تجديد رخصة القيادة الآن");
      setTimeout(() => {
        window.location.href = "/renew.html";
      }, 900);
      return;
    }

    // خدمات أخرى (محاكاة)
    speak("تم إرسال طلب الخدمة بنجاح");
    alert("تم تنفيذ الخدمة (محاكاة): " + service);
  } catch (err) {
    alert("خطأ: " + err.message);
  }
}

// ----------------------
// صفحة تجديد الرخصة الجديدة (renew)
// ----------------------

async function renewVoiceFlow() {
  try {
    speak("الرجاء قول رقم الرخصة الآن");
    statusEl().innerText = "استمع... رقم الرخصة";
    const lic = await recordVoiceOnce();
    document.getElementById("licenseInput").value = lic;

    speak("كم سنة تريدين تجديد الرخصة؟");
    statusEl().innerText = "استمع... عدد السنوات";
    const yrs = await recordVoiceOnce();
    document.getElementById("yearsInput").value = yrs;

    speak("جاري تنفيذ عملية التجديد");
    setTimeout(() => {
      window.location.href = "/done.html";
    }, 1200);
  } catch (err) {
    alert("خطأ: " + err.message);
  }
}

// ----------------------
// صفحة النجاح (done)
// ----------------------

function donePageVoice() {
  speak("تم تجديد الرخصة بنجاح. شكراً لاستخدامك خدمة أبشر.");
}

// ----------------------
// تشغيل الأزرار حسب الصفحة
// ----------------------

document.addEventListener("DOMContentLoaded", () => {
  // login
  const vLogin = document.getElementById("voiceLogin");
  if (vLogin) vLogin.onclick = loginVoice;

  // verify
  const vCode = document.getElementById("voiceCode");
  if (vCode) vCode.onclick = codeVoice;

  // services
  const vService = document.getElementById("voiceService");
  if (vService) vService.onclick = serviceVoice;

  // renew
  const renewBtn = document.getElementById("renewVoice");
  if (renewBtn) renewBtn.onclick = renewVoiceFlow;

  // done
  const msg = document.getElementById("msg");
  if (msg) donePageVoice();
});