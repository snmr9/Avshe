// public/script.js
// يعتمد على: واجهات index.html, verify.html, services.html
// يتصل بـ /api/ai على الخادم

const statusEl = () => document.getElementById("status");
const speak = (text) => {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ar-SA";
  // حاول اختيار صوت ذكر عربي إن وُجد
  const trySetMaleArabic = () => {
    const voices = speechSynthesis.getVoices();
    for (let v of voices) {
      if ((/arabic|arab/gi).test(v.name) || v.lang.startsWith("ar")) {
        // لا نضمن النوع (ذكر/أنثى)، لكن نفضّل هذا الصوت
        u.voice = v;
        break;
      }
    }
  };
  // voices may not be loaded immediately
  if (speechSynthesis.getVoices().length === 0) {
    speechSynthesis.onvoiceschanged = trySetMaleArabic;
  } else trySetMaleArabic();

  speechSynthesis.cancel();
  speechSynthesis.speak(u);
};

function recordVoiceOnce() {
  return new Promise((resolve, reject) => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      reject(new Error("متصفحك لا يدعم التعرف على الصوت. استخدم Chrome/Edge على الكمبيوتر."));
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Recognition();
    rec.lang = "ar-SA";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      const txt = e.results[0][0].transcript;
      resolve(txt);
    };
    rec.onerror = (err) => reject(err);
    rec.onnomatch = () => reject(new Error("لم يتم التعرف على الكلام"));
    rec.start();
  });
}

// helper: call server AI proxy
async function askAI(userText, context = []) {
  // messages: system + history + userText
  const messages = [
    { role: "system", content: "أنت مساعد لإدارة خدمات أبشر. اسأل المستخدم عن البيانات المطلوبة وأدخلها في الحقول المناسبة. كُن موجزاً وواضحاً." },
    ...context,
    { role: "user", content: userText }
  ];
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type":"application/json" },
    body: JSON.stringify({ messages })
  });
  if (!res.ok) throw new Error("AI request failed");
  const data = await res.json();
  // OpenAI response shape
  const reply = data.choices?.[0]?.message?.content || "";
  return reply;
}

// ---- Flows for pages ----

// INDEX PAGE: login via voice
async function loginVoice() {
  try {
    statusEl().innerText = "استمع... قُل رقم الهوية";
    speak("الرجاء قول رقم الهوية الآن");
    const id = await recordVoiceOnce();
    document.getElementById("usernameInput").value = id;

    statusEl().innerText = "استمع... قُل الرقم السري";
    speak("الرجاء قول الرقم السري الآن");
    const pass = await recordVoiceOnce();
    document.getElementById("passwordInput").value = pass;

    // (اختياري) يمكن سؤال الـ AI للتأكد أو تسجيل الدخول الوهمي
    statusEl().innerText = "جارٍ التحقق ...";
    speak("جارٍ التحقق من البيانات. سيتم توجيهك لصفحة رمز التحقق");
    // تأخير بسيط
    setTimeout(()=> {
      window.location.href = "/verify.html";
    }, 900);
  } catch (err) {
    alert("خطأ بالتعرف على الصوت: " + (err.message || err));
  }
}

// VERIFY PAGE
async function codeVoice() {
  try {
    statusEl().innerText = "استمع... قُل رمز التحقق";
    speak("تم إرسال رمز التحقق إلى هاتفك، الرجاء قوله الآن");
    const code = await recordVoiceOnce();
    document.getElementById("codeInput").value = code;
    speak("تم استلام الرمز. سيتم توجيهك للصفحة الرئيسية للخدمات");
    setTimeout(()=> window.location.href = "/services.html", 700);
  } catch (err) {
    alert("تعذر التعرف على الصوت: " + (err.message || err));
  }
}

// SERVICES PAGE
async function serviceVoice() {
  try {
    speak("ما هي الخدمة التي تريدين تنفيذها؟");
    statusEl().innerText = "استمع... قُل نوع الخدمة";
    const service = await recordVoiceOnce();
    document.getElementById("serviceInput").value = service;

    // نستخدم AI لفهم إذا كانت خدمة تحتاج خطوات إضافية
    statusEl().innerText = "جارٍ تحليل الخدمة...";
    const aiReply = await askAI(`المستخدم قال: "${service}". ما هي البيانات المطلوبة لتنفيذ هذه الخدمة؟ اعد صياغة الجواب القصير بالعربية.`);
    // نجعل الـ AI يرد بصوت (موجز)
    speak(aiReply);

    // تحليل بسيط محلي للـ "تجديد رخصتي"
    if (/جدد|تجديد.*رخص/i.test(service)) {
      const extraDiv = document.getElementById("extraInputs");
      extraDiv.innerHTML = `
        <label>رقم الرخصة</label><input id="licenseInput" placeholder="رقم الرخصة"/>
        <label>عدد السنوات</label><input id="yearsInput" placeholder="عدد السنوات"/>
        <div style="margin-top:10px;"><button id="voiceRenew">🎤 إدخال بيانات التجديد</button></div>
      `;
      document.getElementById("voiceRenew").onclick = async () => {
        try {
          speak("الرجاء قول رقم الرخصة");
          const lic = await recordVoiceOnce();
          document.getElementById("licenseInput").value = lic;

          speak("كم سنة تريد التجديد؟");
          const yrs = await recordVoiceOnce();
          document.getElementById("yearsInput").value = yrs;

          // نخبر الـ AI بالمعلومتين ونطلب رسالة تأكيد
          const confirmText = await askAI(`نفّذت تجديد رخصة. رقم: ${lic}, سنوات: ${yrs}. أعد رسالة تأكيد موجزة بالعربية.`);
          speak(confirmText);
          alert("تم تنفيذ التجديد (محاكاة): " + lic + " — " + yrs + " سنة");
        } catch (err) {
          alert("خطأ في إدخال صوتي: " + (err.message || err));
        }
      };
    } else {
      // خدمة عامة — نطلب من AI خطوات تنفيذية (محاكاة)
      const execReply = await askAI(`نفّذ الخدمة التالية (محاكاة): ${service}. ماذا يجب فعله؟ اجب بموجز.`);
      speak(execReply);
      alert("تم إرسال طلب الخدمة (محاكاة): " + service);
    }
  } catch (err) {
    alert("حدث خطأ: " + (err.message || err));
  }
}

// attach to buttons if they exist (same file used by all pages)
document.addEventListener("DOMContentLoaded", () => {
  const vLogin = document.getElementById("voiceLogin");
  if (vLogin) vLogin.onclick = loginVoice;

  const tLogin = document.getElementById("textLogin");
  if (tLogin) tLogin.onclick = () => {
    // بسيط: يأخذ القيم وينتقل لصفحة التحقق
    const u = document.getElementById("usernameInput").value;
    const p = document.getElementById("passwordInput").value;
    if (!u || !p) { alert("أكمل الحقول"); return; }
    speak("تم إدخال البيانات. سيتم إرسال رمز التحقق إلى هاتفك");
    setTimeout(()=> window.location.href = "/verify.html", 800);
  };

  const vCode = document.getElementById("voiceCode");
  if (vCode) vCode.onclick = codeVoice;

  const vService = document.getElementById("voiceService");
  if (vService) vService.onclick = serviceVoice;
});