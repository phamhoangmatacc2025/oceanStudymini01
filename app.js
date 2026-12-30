// ==========================================================
// OceanStudy Mini — Pure HTML/CSS/JS (LocalStorage Store)
// Thiết kế & Sáng tạo bởi Phạm Hoàng
// ==========================================================

const DB_KEY = "oceanstudy_mini_db_v1";
const ADMIN_SESSION_KEY = "oceanstudy_mini_admin_logged_in";
const STUDENT_SESSION_KEY = "oceanstudy_mini_student_id";
const DEFAULT_ADMIN_PASS_HASH = "40ff0b285489abffcbfe65dd2b6eaec14050ce721c2c73b3f59f965650910365";

function sha256Hex(ascii) {
  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = "";
  const words = [];
  const utf8 = unescape(encodeURIComponent(ascii));
  const asciiBitLength = utf8.length * 8;
  const hash = [];
  const k = [];
  let primeCounter = 0;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  const str = utf8 + "\x80" + "\x00".repeat((64 - ((utf8.length + 9) % 64)) % 64);
  for (let i = 0; i < str.length; i++) {
    words[i >> 2] |= str.charCodeAt(i) << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash.pop();
      hash[4] = (hash[4] + temp1) | 0;
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? "0" : "") + b.toString(16);
    }
  }
  return result;
}

const ALL_SUBJECTS = [
  "Toán",
  "Ngữ Văn",
  "Tiếng Anh",
  "Vật Lý",
  "Hóa Học",
  "Sinh Học",
  "Lịch Sử",
  "Địa Lý",
  "GDCD / KTPL",
  "Tin Học",
  "Công Nghệ",
];

const DEFAULT_DB = {
  settings: {
    freeTrialLimit: 2, // Số lượt làm thử miễn phí mỗi đề
    defaultExamPrice: 10000, // Giá đề lẻ mặc định (VNĐ)
    semesterPassPrice: 149000, // Giá gói 1 Kỳ Thi (toàn hệ thống)
    semesterPassLabel: "Gói 1 Kỳ Thi (Mở khóa toàn hệ thống)",
    bankCode: "MBBank",
    bankAccount: "0398328943",
    bankAccountName: "PHAM MINH HOANG",
    orderPrefix: "OS",
    sepayWebhookUrl: "https://script.google.com/macros/s/AKfycbwEy913YMs7fjbSBWMVWHYy6CdhvKesfKDlk51s6tNv2JZqbGY6O7vwnORF3bwU5d7d/exec",
    adminUsername: "admin",
    adminPasswordHash: DEFAULT_ADMIN_PASS_HASH,
    googleScriptUrl: "https://script.google.com/macros/s/AKfycbwEy913YMs7fjbSBWMVWHYy6CdhvKesfKDlk51s6tNv2JZqbGY6O7vwnORF3bwU5d7d/exec",
    googleDriveFolderId: "",
    chatbotEnabled: true,
    chatbotName: "Trợ lý OceanStudy",
    chatbotGreeting:
      "Chào bạn! Mình là trợ lý OceanStudy. Bạn cần hỗ trợ về làm đề, thanh toán SePay hay Gói 1 Kỳ Thi?",
    chatbotFallback:
      "Mình đã chuyển câu hỏi của bạn tới hộp thư Admin! Bạn cũng có thể liên hệ trực tiếp Zalo/SĐT 0398328943 để được hỗ trợ nhanh nhất.",
    supportContact: "Zalo/SĐT: 0398328943 (Phạm Hoàng)",
  },
  chatbotFaqs: [
    {
      id: "faq1",
      keyword: "làm bài,thi,cách,bắt đầu",
      question: "Cách làm bài thi?",
      answer:
        "Bạn chỉ cần chọn Khối 10, 11 hoặc 12 ở trang chủ, chọn môn rồi bấm Làm đề ngay. Mỗi đề đều có lượt làm thử miễn phí!",
    },
    {
      id: "faq2",
      keyword: "kỳ thi,gói,toàn hệ thống,vip",
      question: "Gói 1 Kỳ Thi là gì?",
      answer:
        "Bạn tạo tài khoản ở góc trên bên phải và mua Gói 1 Kỳ Thi để mở khóa vô hạn toàn bộ đề Khối 10, 11, 12 suốt kỳ thi!",
    },
    {
      id: "faq3",
      keyword: "thanh toán,sepay,qr,chuyển khoản",
      question: "Cách thanh toán SePay?",
      answer:
        "Khi hết lượt miễn phí, bạn bấm Mở khóa và quét mã VietQR bằng App Ngân hàng bất kỳ đúng số tiền và nội dung CK.",
    },
  ],
  supportMessages: [],
  users: [], // [{ id, name, username, password, semesterPassActive, semesterPassPaidAt }]
  vouchers: [], // [{ id, code, type, targetId, title, maxUses, usedCount, isActive, createdAt }]
  bundles: [
    { id: "b1", grade: 10, subject: "Toán", title: "Trọn bộ Toán Khối 10", price: 39000, isActive: true },
    { id: "b2", grade: 11, subject: "Toán", title: "Trọn bộ Toán Khối 11", price: 45000, isActive: true },
    { id: "b3", grade: 12, subject: "Toán", title: "Trọn bộ Toán Khối 12", price: 59000, isActive: true },
    { id: "b4", grade: 12, subject: "Tiếng Anh", title: "Trọn bộ Tiếng Anh Khối 12", price: 49000, isActive: true },
  ],
  exams: [
    {
      id: "ex10_toan_1",
      title: "Đề kiểm tra 15 phút Hàm số - Khối 10",
      description: "Ôn tập nhanh tập xác định, tính đơn điệu hàm bậc nhất và bậc hai.",
      grade: 10,
      subject: "Toán",
      durationMinutes: 15,
      price: 10000,
      isPublished: true,
      questions: [
        {
          id: "q1",
          content: "Tập xác định của hàm số $y = \\frac{1}{x - 2}$ là:",
          optionA: "$\\mathbb{R} \\setminus \\{2\\}$",
          optionB: "$\\mathbb{R} \\setminus \\{-2\\}$",
          optionC: "$(2; +\\infty)$",
          optionD: "$\\mathbb{R}$",
          correctAnswer: "A",
          explanation: "Mẫu số khác 0 nên $x - 2 \\neq 0 \\Leftrightarrow x \\neq 2$.",
        },
        {
          id: "q2",
          content: "Hàm số y = 2x - 3 đồng biến trên khoảng nào?",
          optionA: "(-∞; 3/2)",
          optionB: "(3/2; +∞)",
          optionC: "R",
          optionD: "(-∞; 0)",
          correctAnswer: "C",
          explanation: "Hệ số góc a = 2 > 0 nên hàm số đồng biến trên R.",
        },
        {
          id: "q3",
          type: "MCQ",
          content: "Đỉnh của parabol y = x² - 4x + 3 có tọa độ là:",
          optionA: "(2; -1)",
          optionB: "(-2; 15)",
          optionC: "(2; 1)",
          optionD: "(4; 3)",
          correctAnswer: "A",
          explanation: "Hoành độ đỉnh x = 2, tung độ y = 4 - 8 + 3 = -1.",
        },
        {
          id: "q4",
          type: "TF",
          content: "Đúng hay Sai: Hàm số y = x² là hàm số chẵn trên R.",
          optionA: "",
          optionB: "",
          optionC: "",
          optionD: "",
          correctAnswer: "ĐÚNG",
          explanation: "Với mọi x thuộc R, f(-x) = (-x)² = x² = f(x) nên đây là hàm số chẵn.",
        },
      ],
    },
    {
      id: "ex11_toan_1",
      title: "Đề ôn tập Lượng giác - Khối 11",
      description: "Các câu hỏi trọng tâm công thức lượng giác và phương trình cơ bản.",
      grade: 11,
      subject: "Toán",
      durationMinutes: 30,
      price: 10000,
      isPublished: true,
      questions: [
        {
          id: "q1",
          content: "Giá trị của sin(π/6) bằng:",
          optionA: "1/2",
          optionB: "√3 / 2",
          optionC: "√2 / 2",
          optionD: "1",
          correctAnswer: "A",
          explanation: "sin(30°) = sin(π/6) = 1/2.",
        },
        {
          id: "q2",
          content: "Công thức nào sau đây đúng?",
          optionA: "sin²x + cos²x = 1",
          optionB: "sin²x - cos²x = 1",
          optionC: "sinx + cosx = 1",
          optionD: "tanx . cotx = -1",
          correctAnswer: "A",
          explanation: "Hệ thức lượng giác cơ bản: sin²x + cos²x = 1.",
        },
      ],
    },
    {
      id: "ex12_toan_1",
      title: "Đề thi thử THPT Quốc Gia - Toán Khối 12 (Đề 01)",
      description: "Đề luyện nhanh Khảo sát hàm số, Mũ - Logarit và Tích phân.",
      grade: 12,
      subject: "Toán",
      durationMinutes: 45,
      price: 15000,
      isPublished: true,
      questions: [
        {
          id: "q1",
          content: "Đạo hàm của hàm số y = e^(2x) là:",
          optionA: "2e^(2x)",
          optionB: "e^(2x)",
          optionC: "2xe^(2x-1)",
          optionD: "e^x",
          correctAnswer: "A",
          explanation: "(e^u)' = u' . e^u = 2e^(2x).",
        },
        {
          id: "q2",
          content: "Tập nghiệm của bất phương trình log₂(x) > 3 là:",
          optionA: "(8; +∞)",
          optionB: "(0; 8)",
          optionC: "(6; +∞)",
          optionD: "(9; +∞)",
          correctAnswer: "A",
          explanation: "log₂(x) > 3 ⇔ x > 2³ = 8.",
        },
        {
          id: "q3",
          content: "Nguyên hàm của hàm số $f(x) = 3x^2$ là:",
          optionA: "$x^3 + C$",
          optionB: "$6x + C$",
          optionC: "$3x^3 + C$",
          optionD: "$\\frac{x^3}{3} + C$",
          correctAnswer: "A",
          explanation: "$\\int 3x^2\\,dx = x^3 + C$.",
        },
      ],
    },
  ],
  attempts: {},
  attemptLogs: [
    {
      examId: "ex12_toan_1",
      examTitle: "Đề thi thử THPT Quốc Gia - Toán Khối 12 (Đề 01)",
      grade: 12,
      subject: "Toán",
      studentName: "Huỳnh Thị Ni",
      correct: 3,
      total: 3,
      score10: 10,
      createdAt: "2026-12-30T08:00:00.000Z",
    },
    {
      examId: "ex10_toan_1",
      examTitle: "Đề kiểm tra 15 phút Hàm số - Khối 10",
      grade: 10,
      subject: "Toán",
      studentName: "Gia Bảo",
      correct: 3,
      total: 3,
      score10: 10,
      createdAt: "2026-12-30T07:30:00.000Z",
    },
    {
      examId: "ex11_toan_1",
      examTitle: "Đề ôn tập Lượng giác - Khối 11",
      grade: 11,
      subject: "Toán",
      studentName: "Minh Anh",
      correct: 2,
      total: 2,
      score10: 10,
      createdAt: "2026-12-30T07:00:00.000Z",
    },
    {
      examId: "ex12_toan_1",
      examTitle: "Đề thi thử THPT Quốc Gia - Toán Khối 12 (Đề 01)",
      grade: 12,
      subject: "Toán",
      studentName: "Thảo Vy",
      correct: 2,
      total: 3,
      score10: 6.67,
      createdAt: "2026-12-30T06:45:00.000Z",
    },
  ],
  unlockedExams: [],
  unlockedBundles: [],
  payments: [],
};

function loadDB() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_DB));
    return structuredClone(DEFAULT_DB);
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed.users) parsed.users = [];
    if (!parsed.vouchers) parsed.vouchers = [];
    if (!parsed.chatbotFaqs) parsed.chatbotFaqs = structuredClone(DEFAULT_DB.chatbotFaqs);
    if (!parsed.supportMessages) parsed.supportMessages = [];
    if (parsed.settings.chatbotEnabled === undefined) {
      parsed.settings.chatbotEnabled = true;
      parsed.settings.chatbotName = DEFAULT_DB.settings.chatbotName;
      parsed.settings.chatbotGreeting = DEFAULT_DB.settings.chatbotGreeting;
      parsed.settings.chatbotFallback = DEFAULT_DB.settings.chatbotFallback;
      parsed.settings.supportContact = DEFAULT_DB.settings.supportContact;
    }
    if (!parsed.settings.semesterPassPrice) {
      parsed.settings.semesterPassPrice = DEFAULT_DB.settings.semesterPassPrice;
    }
    if (!parsed.settings.semesterPassLabel) {
      parsed.settings.semesterPassLabel = DEFAULT_DB.settings.semesterPassLabel;
    }
    if (!parsed.settings.googleScriptUrl) {
      parsed.settings.googleScriptUrl = DEFAULT_DB.settings.googleScriptUrl;
    }
    if (!parsed.settings.sepayWebhookUrl) {
      parsed.settings.sepayWebhookUrl = DEFAULT_DB.settings.sepayWebhookUrl;
    }
    // Di chuyển mật khẩu cũ sang dạng băm SHA-256 & xóa token nhạy cảm khỏi localStorage
    if (parsed.settings.adminPassword) {
      parsed.settings.adminPasswordHash = sha256Hex(parsed.settings.adminPassword);
      delete parsed.settings.adminPassword;
    }
    if (!parsed.settings.adminPasswordHash) {
      parsed.settings.adminPasswordHash = DEFAULT_ADMIN_PASS_HASH;
    }
    delete parsed.settings.sepayWebhookKey;
    parsed.users.forEach((u) => {
      if (u.password) {
        u.passwordHash = sha256Hex(u.password);
        delete u.password;
      }
    });
    return parsed;
  } catch {
    localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_DB));
    return structuredClone(DEFAULT_DB);
  }
}

let cloudSyncTimer = null;

function saveDB(db, skipCloudSync = false) {
  if (!skipCloudSync) {
    db.updatedAt = Date.now();
  }
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  if (!skipCloudSync) {
    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      pushStateToCloud(db);
    }, 600);
  }
}

function pushStateToCloud(db) {
  const url = db.settings?.googleScriptUrl || db.settings?.sepayWebhookUrl;
  if (!url) return;
  try {
    const cleanDb = structuredClone(db);
    if (cleanDb.settings) {
      delete cleanDb.settings.sepayWebhookKey;
      delete cleanDb.settings.adminPassword;
    }
    if (Array.isArray(cleanDb.payments)) {
      cleanDb.payments = cleanDb.payments.slice(0, 100).map((p) => {
        const copy = { ...p };
        delete copy.receiptImage;
        return copy;
      });
    }
    syncToGoogleAppsScript(db, {
      action: "syncState",
      updatedAt: cleanDb.updatedAt || Date.now(),
      stateJson: JSON.stringify(cleanDb),
    });
  } catch {
    // ignore sync errors
  }
}

function fetchCloudStateJsonp(url) {
  return new Promise((resolve, reject) => {
    const cbName = "__cloudCb_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
    const script = document.createElement("script");
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Timeout"));
    }, 8000);

    function cleanup() {
      clearTimeout(timer);
      delete window[cbName];
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[cbName] = (data) => {
      cleanup();
      resolve(data);
    };

    const sep = url.includes("?") ? "&" : "?";
    script.src = `${url}${sep}action=getState&callback=${cbName}`;
    script.onerror = () => {
      cleanup();
      reject(new Error("Network error"));
    };
    document.head.appendChild(script);
  });
}

async function syncFromCloud(forceNotify = false) {
  const db = loadDB();
  const url = db.settings?.googleScriptUrl || db.settings?.sepayWebhookUrl;
  if (!url) return;

  try {
    const res = await fetchCloudStateJsonp(url);
    if (!res || !res.ok) return;

    if (!res.hasData) {
      if (forceNotify) {
        pushStateToCloud(db);
        alert("✓ Đã đẩy dữ liệu hiện tại từ máy này lên Cloud để đồng bộ!");
      }
      return;
    }

    const cloudTime = Number(res.updatedAt || 0);
    const localTime = Number(db.updatedAt || 0);

    if (cloudTime > localTime && res.stateJson) {
      const cloudDb = JSON.parse(res.stateJson);
      cloudDb.updatedAt = cloudTime;
      saveDB(cloudDb, true);
      render();
      if (forceNotify) {
        alert("✓ Đã tải dữ liệu mới nhất từ Cloud về thiết bị này!");
      }
    } else if (forceNotify) {
      pushStateToCloud(db);
      alert("✓ Dữ liệu giữa Điện thoại và Máy tính đã được đồng bộ!");
    }
  } catch {
    if (forceNotify) {
      alert("⚠️ Chưa đồng bộ được. Hãy chắc chắn đã cập nhật Google Apps Script Phiên bản mới!");
    }
  }
}

function getGuestChatId() {
  const key = "oceanstudy_guest_chat_id";
  let gid = localStorage.getItem(key);
  if (!gid) {
    gid = "guest_" + Math.floor(1000 + Math.random() * 9000);
    localStorage.setItem(key, gid);
  }
  return gid;
}

function getChatIdentity(db) {
  const user = getCurrentUser(db);
  if (user) {
    return {
      senderKey: user.id,
      senderName: `${user.name} (${user.username})`,
      badge: "Thành viên",
    };
  }
  const gid = getGuestChatId();
  return {
    senderKey: gid,
    senderName: `Khách #${gid.replace("guest_", "")}`,
    badge: "Khách",
  };
}
function getCurrentUser(db) {
  const uid = localStorage.getItem(STUDENT_SESSION_KEY);
  if (!uid) return null;
  return (db.users || []).find((u) => u.id === uid) || null;
}

function formatVnd(amount) {
  return new Intl.NumberFormat("vi-VN").format(Number(amount || 0)) + "đ";
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ==========================================================
// App Router & State
// ==========================================================
const state = {
  view: "home", // home | grade | exam | adminLogin | admin
  grade: 12,
  subjectFilter: "ALL",
  examId: null,
  activeQuestions: [],
  answers: {},
  result: null,
  secondsLeft: 0,
  timerInterval: null,
  adminTab: "overview",
  editingExamId: null,
  pendingOrder: null,
  authTab: "login", // login | register
  pendingAfterAuth: null,
  chatOpen: false,
  chatMessages: [],
  adminChatOpen: false,
  adminChatThreadId: null,
  soundEnabled: true,
};

// ==========================================================
// Web Audio API Sound Effects (Không cần file mp3 ngoài)
// ==========================================================
let audioCtx = null;
function playQuizSound(type) {
  if (!state.soundEnabled) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    const playTone = (freq, start, duration, wave = "sine", gainVal = 0.14) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(gainVal, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };

    if (type === "correct") {
      playTone(523.25, now, 0.12, "triangle", 0.16);       // C5
      playTone(659.25, now + 0.09, 0.14, "triangle", 0.16); // E5
      playTone(783.99, now + 0.18, 0.22, "triangle", 0.18); // G5
    } else if (type === "wrong") {
      playTone(220, now, 0.16, "sawtooth", 0.08);
      playTone(175, now + 0.14, 0.22, "sawtooth", 0.08);
    } else if (type === "finish") {
      playTone(523.25, now, 0.12, "triangle", 0.15);
      playTone(659.25, now + 0.1, 0.12, "triangle", 0.15);
      playTone(783.99, now + 0.2, 0.12, "triangle", 0.15);
      playTone(1046.5, now + 0.3, 0.35, "triangle", 0.18);
    }
  } catch {
    // ignore audio errors
  }
}

function toggleQuizSound() {
  state.soundEnabled = !state.soundEnabled;
  if (state.soundEnabled) playQuizSound("correct");
  render();
}

function stopTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

function navigate(view, opts = {}) {
  stopTimer();
  state.view = view;
  if (opts.grade !== undefined) state.grade = opts.grade;
  if (opts.subjectFilter !== undefined) state.subjectFilter = opts.subjectFilter;
  if (opts.examId !== undefined) state.examId = opts.examId;
  if (opts.adminTab !== undefined) state.adminTab = opts.adminTab;
  if (opts.editingExamId !== undefined) state.editingExamId = opts.editingExamId;
  window.scrollTo({ top: 0, behavior: "smooth" });
  render();
}

function getExamAccess(db, exam) {
  const user = getCurrentUser(db);
  const unlockedBySemester = Boolean(user && user.semesterPassActive);
  const bundle = db.bundles.find(
    (b) => b.isActive && b.grade === exam.grade && b.subject === exam.subject
  );
  const unlockedByExam = db.unlockedExams.includes(exam.id);
  const unlockedByBundle = bundle ? db.unlockedBundles.includes(bundle.id) : false;
  const unlocked = unlockedBySemester || unlockedByExam || unlockedByBundle;

  const used = Number(db.attempts[exam.id] || 0);
  const limit = Math.max(0, Number(db.settings.freeTrialLimit ?? 2));
  const remaining = Math.max(0, limit - used);

  return {
    unlocked,
    unlockedBySemester,
    used,
    limit,
    remaining,
    canAttempt: unlocked || remaining > 0,
    bundle,
  };
}

// ==========================================================
// Shared Header Actions & Footer
// ==========================================================
function renderTopbarActions(db) {
  const user = getCurrentUser(db);
  const accountBtn = user
    ? `<button class="btn-account-corner" onclick="openAuthModal('account')">
        ${user.semesterPassActive ? "👑" : "🎓"} ${esc(user.name)}
        ${user.semesterPassActive ? `<span class="badge badge-emerald" style="padding:2px 6px;font-size:10px;">1 Kỳ Thi</span>` : ""}
      </button>`
    : `<button class="btn-account-corner" onclick="openAuthModal('login')">
        👤 Đăng nhập / Tạo TK
      </button>`;

  return `
    <div class="topbar-actions">
      ${accountBtn}
      <button class="btn-admin-corner" onclick="openAdmin()">🔒 Admin</button>
    </div>
  `;
}

function renderFooter() {
  return `
    <footer class="site-footer">
      Thiết kế &amp; Sáng tạo bởi <strong>Phạm Hoàng</strong> • OceanStudy Mini
    </footer>
  `;
}

function getEncouragement(score10) {
  if (score10 >= 9) {
    return "🎉 Xuất sắc! Phong độ đỉnh cao, cứ thế phát huy nhé!";
  }
  if (score10 >= 7) {
    return "🌟 Làm tốt lắm! Cố thêm chút nữa là chạm mốc điểm 9-10 rồi!";
  }
  if (score10 >= 5) {
    return "💪 Khá ổn rồi! Xem lại các câu màu đỏ bên dưới để chắc kiến thức hơn nhé!";
  }
  return "🌱 Đừng nản nhé! Sai ở đâu mình sửa ở đó, làm lại thêm lượt nữa là tiến bộ ngay!";
}

function renderLeaderboard(db) {
  const logs = db.attemptLogs || [];

  // Top điểm cao nhất
  const topScores = [...logs]
    .map((l) => ({
      ...l,
      score10: l.score10 ?? Math.round((l.correct / Math.max(1, l.total)) * 1000) / 100,
      studentName: l.studentName || "Học sinh khách",
    }))
    .sort((a, b) => b.score10 - a.score10 || new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  // Top làm nhiều đề nhất
  const countMap = new Map();
  logs.forEach((l) => {
    const name = l.studentName || "Học sinh khách";
    const s10 = l.score10 ?? Math.round((l.correct / Math.max(1, l.total)) * 1000) / 100;
    const prev = countMap.get(name) || { name, count: 0, bestScore: 0 };
    prev.count += 1;
    if (s10 > prev.bestScore) prev.bestScore = s10;
    countMap.set(name, prev);
  });
  const topActive = Array.from(countMap.values())
    .sort((a, b) => b.count - a.count || b.bestScore - a.bestScore)
    .slice(0, 5);

  return `
    <div class="leaderboard-wrap">
      <div class="lb-card">
        <h3 style="font-size:16px;font-weight:800;">🏆 Bảng Xếp Hạng Điểm Cao Nhất</h3>
        <p style="font-size:12px;color:var(--slate-500);margin-top:2px;">Những bạn đạt điểm ấn tượng nhất</p>
        ${
          topScores.length === 0
            ? `<p style="font-size:13px;color:var(--slate-500);margin-top:12px;">Chưa có dữ liệu thi.</p>`
            : topScores
                .map(
                  (item, idx) => `
                <div class="lb-row">
                  <div style="display:flex;align-items:center;">
                    <span class="lb-rank r${idx + 1}">${idx + 1}</span>
                    <div>
                      <div style="font-weight:700;">${esc(item.studentName)}</div>
                      <div style="font-size:11px;color:var(--slate-500);">Khối ${item.grade} • ${esc(item.subject)}</div>
                    </div>
                  </div>
                  <strong style="color:var(--emerald-700);font-size:14px;">${Number(item.score10).toFixed(2)}đ</strong>
                </div>`
                )
                .join("")
        }
      </div>

      <div class="lb-card">
        <h3 style="font-size:16px;font-weight:800;">🔥 Top Chăm Chỉ Làm Nhiều Nhất</h3>
        <p style="font-size:12px;color:var(--slate-500);margin-top:2px;">Xếp hạng theo số lượt luyện đề</p>
        ${
          topActive.length === 0
            ? `<p style="font-size:13px;color:var(--slate-500);margin-top:12px;">Chưa có dữ liệu thi.</p>`
            : topActive
                .map(
                  (item, idx) => `
                <div class="lb-row">
                  <div style="display:flex;align-items:center;">
                    <span class="lb-rank r${idx + 1}">${idx + 1}</span>
                    <div>
                      <div style="font-weight:700;">${esc(item.name)}</div>
                      <div style="font-size:11px;color:var(--slate-500);">Cao nhất: ${Number(item.bestScore).toFixed(2)}đ</div>
                    </div>
                  </div>
                  <strong style="color:var(--ocean-700);font-size:14px;">${item.count} lượt</strong>
                </div>`
                )
                .join("")
        }
      </div>
    </div>
  `;
}

// ==========================================================
// Render Entry
// ==========================================================
function render() {
  const app = document.getElementById("app");
  if (state.view === "home") app.innerHTML = renderHome();
  else if (state.view === "grade") app.innerHTML = renderGradePage();
  else if (state.view === "exam") app.innerHTML = renderExamPage();
  else if (state.view === "adminLogin") app.innerHTML = renderAdminLogin();
  else if (state.view === "admin") app.innerHTML = renderAdminPage();

  renderChatbot();
  renderMath(app);
}

function renderMath(el) {
  if (!el || typeof window.renderMathInElement !== "function") return;
  try {
    window.renderMathInElement(el, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false },
      ],
      throwOnError: false,
    });
  } catch {
    // ignore KaTeX parse errors
  }
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ==========================================================
// 1. HOME PAGE
// ==========================================================
function renderHome() {
  const db = loadDB();
  const user = getCurrentUser(db);

  return `
    <header class="topbar">
      <div class="topbar-inner">
        <a class="brand" onclick="navigate('home')">
          <div class="brand-icon">OS</div>
          <div>
            <span class="brand-name">Ocean<span>Study</span></span>
            <span class="brand-badge">Mini</span>
          </div>
        </a>
        ${renderTopbarActions(db)}
      </div>
    </header>

    <main class="hero-wrap">
      <div class="hero-text">
        <div class="hero-pill">⚡ Vào là làm đề ngay • Không cần đăng ký tài khoản</div>
        <h1 class="hero-title">Chọn khối của bạn và <span>bắt đầu luyện đề</span></h1>
        <p class="hero-desc">
          Mỗi đề đều có lượt làm thử miễn phí. Hoặc tạo tài khoản để mua
          <strong>${esc(db.settings.semesterPassLabel)}</strong> chỉ với
          <strong>${formatVnd(db.settings.semesterPassPrice)}</strong> — dùng toàn hệ thống suốt 1 kỳ thi!
        </p>
      </div>

      <div class="grade-grid">
        <button class="grade-card" onclick="navigate('grade', { grade: 10, subjectFilter: 'ALL' })">
          <div class="grade-num g10">10</div>
          <span class="grade-tag">Mới nhất</span>
          <h2>Khối 10</h2>
          <p>Đầy đủ tất cả các môn — Toán, Văn, Anh, Lý, Hóa, Sinh, Sử, Địa...</p>
          <div class="grade-cta">Xem danh sách đề →</div>
        </button>

        <button class="grade-card" onclick="navigate('grade', { grade: 11, subjectFilter: 'ALL' })">
          <div class="grade-num g11">11</div>
          <span class="grade-tag">Phổ biến</span>
          <h2>Khối 11</h2>
          <p>Bứt phá kiến thức — Luyện đề trọng tâm tất cả môn học</p>
          <div class="grade-cta">Xem danh sách đề →</div>
        </button>

        <button class="grade-card" onclick="navigate('grade', { grade: 12, subjectFilter: 'ALL' })">
          <div class="grade-num g12">12</div>
          <span class="grade-tag">Hot</span>
          <h2>Khối 12</h2>
          <p>Ôn thi THPT Quốc Gia — Đề chuẩn cấu trúc mọi môn</p>
          <div class="grade-cta">Xem danh sách đề →</div>
        </button>
      </div>

      <!-- Banner Gói 1 Kỳ Thi Toàn Hệ Thống -->
      <div class="bundle-banner" style="max-width:980px;margin:28px auto 0;">
        <div>
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;opacity:0.9;">👑 Tài khoản thành viên • Giao dịch 1 lần sài 1 kỳ thi</div>
          <h3>${esc(db.settings.semesterPassLabel)}</h3>
          <p>Mở khóa vô hạn TẤT CẢ các đề ở Khối 10, 11, 12 — tất cả các môn học.</p>
        </div>
        ${
          user && user.semesterPassActive
            ? `<span class="badge badge-emerald" style="font-size:13px;padding:9px 15px;">✓ Tài khoản đã kích hoạt Gói 1 Kỳ Thi</span>`
            : `<button class="btn-white" onclick="buySemesterPass()">
                ${user ? "Nâng cấp ngay" : "Tạo TK & Mua"} • ${formatVnd(db.settings.semesterPassPrice)}
              </button>`
        }
      </div>

      <!-- Bảng xếp hạng -->
      ${renderLeaderboard(db)}

      <div class="features-box">
        <div class="feature-item">
          <h3>⚡ Nhanh gọn, không lười</h3>
          <p>Khách vào là chọn khối thi ngay, không bắt buộc đăng ký rườm rà.</p>
        </div>
        <div class="feature-item">
          <h3>📚 Đủ tất cả môn học</h3>
          <p>Toán, Văn, Anh, Lý, Hóa, Sinh, Sử, Địa, KTPL, Tin, Công nghệ.</p>
        </div>
        <div class="feature-item">
          <h3>👑 Linh hoạt 3 cách mở khóa</h3>
          <p>Mua lẻ từng đề, mua trọn bộ môn, hoặc tạo TK mua Gói 1 Kỳ Thi toàn hệ thống.</p>
        </div>
      </div>
    </main>

    ${renderFooter()}
  `;
}

// ==========================================================
// 2. GRADE EXAMS PAGE (All subjects included)
// ==========================================================
function renderGradePage() {
  const db = loadDB();
  const grade = state.grade;
  const user = getCurrentUser(db);
  const gradeExams = db.exams.filter((e) => e.isPublished && e.grade === grade);
  const gradeBundles = db.bundles.filter((b) => b.isActive && b.grade === grade);

  const subjectSet = new Set(["ALL", ...ALL_SUBJECTS]);
  gradeExams.forEach((e) => subjectSet.add(e.subject));
  gradeBundles.forEach((b) => subjectSet.add(b.subject));
  const subjects = Array.from(subjectSet);

  const filteredExams =
    state.subjectFilter === "ALL"
      ? gradeExams
      : gradeExams.filter((e) => e.subject === state.subjectFilter);

  const activeBundle =
    state.subjectFilter === "ALL"
      ? null
      : gradeBundles.find((b) => b.subject === state.subjectFilter) || null;
  const bundleUnlocked =
    (user && user.semesterPassActive) ||
    (activeBundle ? db.unlockedBundles.includes(activeBundle.id) : false);

  return `
    <header class="topbar">
      <div class="topbar-inner">
        <div style="display:flex;align-items:center;gap:12px;">
          <button class="btn btn-outline btn-sm" onclick="navigate('home')">← Trang chủ</button>
          <div>
            <div style="font-weight:800;font-size:17px;">Đề thi Khối ${grade}</div>
            <div style="font-size:12px;color:var(--slate-500);">Chọn môn bạn cần và làm bài ngay</div>
          </div>
        </div>

        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${[10, 11, 12]
            .map(
              (g) => `
            <button class="btn btn-sm ${g === grade ? "btn-primary" : "btn-outline"}"
              onclick="navigate('grade', { grade: ${g}, subjectFilter: 'ALL' })">
              Khối ${g}
            </button>`
            )
            .join("")}
          ${renderTopbarActions(db)}
        </div>
      </div>
    </header>

    <main class="page-section">
      <div style="font-size:12px;font-weight:700;color:var(--slate-500);margin-bottom:8px;">
        CHỌN MÔN HỌC:
      </div>
      <div class="filter-pills">
        ${subjects
          .map(
            (subj) => `
          <button class="pill ${state.subjectFilter === subj ? "active" : ""}"
            onclick="navigate('grade', { subjectFilter: '${esc(subj)}' })">
            ${subj === "ALL" ? "Tất cả môn" : esc(subj)}
          </button>`
          )
          .join("")}
      </div>

      ${
        activeBundle
          ? `
        <div class="bundle-banner">
          <div>
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;opacity:0.85;">✨ Gói tiết kiệm theo môn</div>
            <h3>${esc(activeBundle.title)}</h3>
            <p>Làm vô hạn tất cả các đề môn ${esc(activeBundle.subject)} Khối ${grade}</p>
          </div>
          ${
            bundleUnlocked
              ? `<span class="badge badge-emerald" style="font-size:13px;padding:8px 14px;">✓ Đã mở khóa bộ môn này</span>`
              : `<button class="btn-white" onclick="openSepayPayment('BUNDLE', '${activeBundle.id}')">
                  Mở khóa bộ • ${formatVnd(activeBundle.price)}
                </button>`
          }
        </div>`
          : ""
      }

      ${
        filteredExams.length === 0
          ? `
        <div class="card" style="margin-top:24px;text-align:center;padding:48px;">
          <h3>Chưa có đề thi cho môn ${state.subjectFilter === "ALL" ? "này" : esc(state.subjectFilter)}</h3>
          <p style="color:var(--slate-500);font-size:13px;">Admin đang cập nhật thêm đề cho môn này. Bạn thử chọn môn hoặc khối khác nhé!</p>
        </div>`
          : `
        <div class="exam-grid">
          ${filteredExams
            .map((exam) => {
              const access = getExamAccess(db, exam);
              let statusBadge = "";
              if (access.unlocked) {
                statusBadge = `<span class="badge badge-emerald">🔓 ${access.unlockedBySemester ? "Gói 1 Kỳ Thi" : "Mở khóa vô hạn"}</span>`;
              } else if (access.remaining > 0) {
                statusBadge = `<span class="badge badge-amber">Miễn phí còn ${access.remaining}/${access.limit} lượt</span>`;
              } else {
                statusBadge = `<span class="badge badge-rose">🔒 Hết lượt thử</span>`;
              }

              return `
              <div class="card">
                <div>
                  <div class="card-top">
                    <span class="badge badge-ocean">${esc(exam.subject)}</span>
                    ${statusBadge}
                  </div>
                  <h3 class="exam-title">${esc(exam.title)}</h3>
                  ${exam.description ? `<p class="exam-desc">${esc(exam.description)}</p>` : ""}
                  <div class="exam-meta">
                    <span>📄 ${exam.questions.length} câu hỏi</span>
                    <span>⏱ ${exam.durationMinutes} phút</span>
                  </div>
                </div>
                <div class="card-footer">
                  ${
                    access.canAttempt
                      ? `<button class="btn btn-primary" onclick="startExam('${exam.id}')">
                          ${access.used === 0 ? "Làm đề ngay" : "Làm lại đề"}
                        </button>`
                      : `<button class="btn btn-danger" onclick="openSepayPayment('EXAM', '${exam.id}')">
                          Mở khóa đề • ${formatVnd(exam.price)}
                        </button>`
                  }
                </div>
              </div>`;
            })
            .join("")}
        </div>`
      }
    </main>

    ${renderFooter()}
  `;
}

// ==========================================================
// 3. EXAM TAKING & PAYWALL PAGE
// ==========================================================
function startExam(examId) {
  const db = loadDB();
  const exam = db.exams.find((e) => e.id === examId);
  if (!exam) return;

  state.examId = examId;
  state.activeQuestions =
    exam.shuffleQuestions !== false
      ? shuffleArray(exam.questions)
      : [...exam.questions];
  state.answers = {};
  state.result = null;
  state.secondsLeft = (exam.durationMinutes || 45) * 60;
  state.view = "exam";
  render();

  const access = getExamAccess(db, exam);
  if (access.canAttempt) {
    stopTimer();
    state.timerInterval = setInterval(() => {
      state.secondsLeft -= 1;
      const el = document.getElementById("exam-timer");
      if (el) el.textContent = formatTimer(Math.max(0, state.secondsLeft));
      if (state.secondsLeft <= 0) {
        stopTimer();
        submitExam();
      }
    }, 1000);
  }
}

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function getInstantQuestionCheer(isCorrect) {
  if (isCorrect) {
    const cheers = [
      "🎉 Chính xác! Bạn nắm bài rất chắc!",
      "🌟 Quá đỉnh! Tiếp tục giữ vững phong độ nhé!",
      "👏 Chuẩn luôn! Ghi nhớ rất tốt!",
    ];
    return cheers[Math.floor(Math.random() * cheers.length)];
  }
  return "💡 Chưa đúng rồi — xem giải thích bên dưới để nhớ ngay câu này nhé!";
}

function selectAnswer(questionId, opt) {
  if (state.result || state.answers[questionId]) return;
  const db = loadDB();
  const exam = db.exams.find((e) => e.id === state.examId);
  const q = exam?.questions.find((item) => item.id === questionId);

  state.answers[questionId] = opt;
  if (q) {
    playQuizSound(opt === q.correctAnswer ? "correct" : "wrong");
  }
  render();
}

function submitExam() {
  stopTimer();
  const db = loadDB();
  const exam = db.exams.find((e) => e.id === state.examId);
  if (!exam) return;

  const accessBefore = getExamAccess(db, exam);
  if (!accessBefore.canAttempt) {
    render();
    return;
  }

  const questionsList =
    state.activeQuestions.length > 0 ? state.activeQuestions : exam.questions;

  let correct = 0;
  const review = questionsList.map((q) => {
    const selected = state.answers[q.id] || null;
    const isCorrect = selected === q.correctAnswer;
    if (isCorrect) correct += 1;
    return { questionId: q.id, selected, correctAnswer: q.correctAnswer, isCorrect, explanation: q.explanation };
  });

  const user = getCurrentUser(db);
  const score10 =
    questionsList.length > 0
      ? Math.round((correct / questionsList.length) * 1000) / 100
      : 0;

  db.attempts[exam.id] = Number(db.attempts[exam.id] || 0) + 1;
  db.attemptLogs.unshift({
    examId: exam.id,
    examTitle: exam.title,
    grade: exam.grade,
    subject: exam.subject,
    userId: user ? user.id : null,
    studentName: user ? user.name : "Học sinh khách",
    correct,
    total: questionsList.length,
    score10,
    createdAt: new Date().toISOString(),
  });
  saveDB(db);

  state.result = {
    correct,
    total: questionsList.length,
    score10,
    review,
  };
  playQuizSound("finish");
  window.scrollTo({ top: 0, behavior: "smooth" });
  render();
}

function renderExamPage() {
  const db = loadDB();
  const exam = db.exams.find((e) => e.id === state.examId);
  if (!exam) {
    return `<div class="page-section"><h2>Không tìm thấy đề</h2><button class="btn btn-primary" onclick="navigate('home')">Về trang chủ</button></div>`;
  }

  const access = getExamAccess(db, exam);

  if (!access.canAttempt && !state.result) {
    return `
      <header class="topbar">
        <div class="topbar-inner">
          <button class="btn btn-outline btn-sm" onclick="navigate('grade', { grade: ${exam.grade} })">← Quay lại Khối ${exam.grade}</button>
          ${renderTopbarActions(db)}
        </div>
      </header>
      <div class="page-section">
        <div class="paywall-box">
          <div style="font-size:40px;">🔒</div>
          <h2 style="margin-top:10px;font-size:22px;font-weight:800;">Bạn đã hết ${access.limit} lượt làm thử miễn phí</h2>
          <p style="margin-top:6px;font-size:14px;color:var(--slate-600);">Đề: <strong>${esc(exam.title)}</strong></p>
          <p style="margin-top:4px;font-size:12px;color:var(--slate-500);">Chọn 1 trong các gói bên dưới để mở khóa qua VietQR SePay:</p>

          <button class="paywall-option" onclick="openSepayPayment('EXAM', '${exam.id}')">
            <div>
              <div style="font-weight:800;font-size:14px;">Mở khóa riêng đề này</div>
              <div style="font-size:12px;color:var(--slate-600);">Làm lại không giới hạn số lần</div>
            </div>
            <strong style="font-size:18px;color:var(--ocean-700);">${formatVnd(exam.price)}</strong>
          </button>

          ${
            access.bundle
              ? `
            <button class="paywall-option" style="border-color:#4f46e5;background:#eef2ff;" onclick="openSepayPayment('BUNDLE', '${access.bundle.id}')">
              <div>
                <div style="font-weight:800;font-size:14px;">${esc(access.bundle.title)}</div>
                <div style="font-size:12px;color:var(--slate-600);">Mở khóa tất cả đề môn ${esc(exam.subject)} Khối ${exam.grade}</div>
              </div>
              <strong style="font-size:18px;color:#4338ca;">${formatVnd(access.bundle.price)}</strong>
            </button>`
              : ""
          }

          <button class="paywall-option bundle" onclick="buySemesterPass()">
            <div>
              <div style="font-size:11px;font-weight:700;opacity:0.9;">👑 SÀI 1 KỲ THI • TOÀN HỆ THỐNG</div>
              <div style="font-weight:800;font-size:14px;">${esc(db.settings.semesterPassLabel)}</div>
              <div style="font-size:12px;opacity:0.9;">Mở khóa mọi đề Khối 10, 11, 12 (cần đăng nhập/tạo TK)</div>
            </div>
            <strong style="font-size:18px;">${formatVnd(db.settings.semesterPassPrice)}</strong>
          </button>
        </div>
      </div>
      ${renderFooter()}
    `;
  }

  const reviewMap = new Map();
  if (state.result) {
    state.result.review.forEach((r) => reviewMap.set(r.questionId, r));
  }

  const questionsList =
    state.activeQuestions.length > 0 ? state.activeQuestions : exam.questions;
  const answeredCount = Object.keys(state.answers).length;
  const totalQuestions = questionsList.length;
  const progressPct =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  return `
    <header class="topbar">
      <div class="topbar-inner">
        <div style="display:flex;align-items:center;gap:10px;">
          <button class="btn btn-outline btn-sm" onclick="navigate('grade', { grade: ${exam.grade} })">← Quay lại</button>
          <div>
            <div style="font-weight:800;font-size:15px;">${esc(exam.title)}</div>
            <div style="font-size:12px;color:var(--slate-500);">
              Khối ${exam.grade} • ${esc(exam.subject)} •
              ${access.unlocked ? "Đã mở khóa vô hạn" : `Còn ${access.remaining} lượt miễn phí`}
            </div>
          </div>
        </div>

        ${
          !state.result
            ? `
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" onclick="toggleQuizSound()" title="Bật/tắt âm thanh">
              ${state.soundEnabled ? "🔊 Âm thanh" : "🔇 Tắt tiếng"}
            </button>
            <div id="exam-timer" class="timer-pill">⏱ ${formatTimer(Math.max(0, state.secondsLeft))}</div>
            <button class="btn btn-primary" onclick="submitExam()">Nộp bài</button>
          </div>`
            : `<button class="btn btn-outline btn-sm" onclick="toggleQuizSound()">
                ${state.soundEnabled ? "🔊 Âm thanh" : "🔇 Tắt tiếng"}
              </button>`
        }
      </div>
    </header>

    <main class="page-section">
      ${
        state.result
          ? `
        <div class="result-banner">
          <div style="flex:1;min-width:240px;">
            <div style="font-size:11px;font-weight:800;color:var(--ocean-600);text-transform:uppercase;">Kết quả chấm điểm</div>
            <div style="display:flex;align-items:baseline;gap:12px;margin-top:4px;flex-wrap:wrap;">
              <span class="score-big">${Number(state.result.score10).toFixed(2)}</span>
              <span style="font-size:14px;color:var(--slate-500);">/ 10 điểm</span>
              <span class="badge badge-emerald">✓ Đúng ${state.result.correct}</span>
              <span class="badge badge-rose">✕ Sai ${state.result.total - state.result.correct}</span>
            </div>
            <div class="encouragement-box">${getEncouragement(state.result.score10)}</div>
          </div>
          <div>
            ${
              access.canAttempt
                ? `<button class="btn btn-primary" onclick="startExam('${exam.id}')">↻ Làm lại đề này</button>`
                : `<button class="btn btn-danger" onclick="openSepayPayment('EXAM', '${exam.id}')">🔒 Mở khóa làm vô hạn • ${formatVnd(exam.price)}</button>`
            }
          </div>
        </div>`
          : ""
      }

      <div class="quiz-layout">
        <div>
          ${questionsList
            .map((q, idx) => {
              const selected = state.answers[q.id];
              const rev = reviewMap.get(q.id);
              const hasPicked = Boolean(selected);
              const isChecked = Boolean(rev || hasPicked);
              const isCorrectNow = rev
                ? rev.isCorrect
                : hasPicked && selected === q.correctAnswer;
              const cardCls = isChecked
                ? isCorrectNow
                  ? "card-correct"
                  : "card-wrong"
                : "";

              return `
              <div id="q-card-${idx}" class="question-card ${cardCls}">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                  <div class="question-title">
                    <span>Câu ${idx + 1}:</span>${esc(q.content)}
                  </div>
                  ${
                    isChecked
                      ? isCorrectNow
                        ? `<span class="badge badge-emerald" style="flex-shrink:0;">✓ Đúng</span>`
                        : `<span class="badge badge-rose" style="flex-shrink:0;">✕ Sai</span>`
                      : ""
                  }
                </div>
                ${q.imageUrl ? `<img src="${esc(q.imageUrl)}" alt="Hình minh họa" class="question-img" />` : ""}
                <div class="options-grid">
                  ${
                    q.type === "TF"
                      ? ["ĐÚNG", "SAI"]
                          .map((opt) => {
                            let cls = "";
                            if (isChecked) {
                              if (q.correctAnswer === opt) cls = "correct";
                              else if (selected === opt && !isCorrectNow) cls = "wrong";
                            }
                            return `
                            <button class="option-btn ${cls}" ${isChecked ? "disabled" : ""} onclick="selectAnswer('${q.id}', '${opt}')">
                              <span class="opt-letter">${opt === "ĐÚNG" ? "✓" : "✕"}</span>
                              <span>${opt === "ĐÚNG" ? "Đúng" : "Sai"}</span>
                            </button>`;
                          })
                          .join("")
                      : ["A", "B", "C", "D"]
                          .map((opt) => {
                            const text = q["option" + opt];
                            let cls = "";
                            if (isChecked) {
                              if (q.correctAnswer === opt) cls = "correct";
                              else if (selected === opt && !isCorrectNow) cls = "wrong";
                            }
                            return `
                            <button class="option-btn ${cls}" ${isChecked ? "disabled" : ""} onclick="selectAnswer('${q.id}', '${opt}')">
                              <span class="opt-letter">${opt}</span>
                              <span>${esc(text)}</span>
                            </button>`;
                          })
                          .join("")
                  }
                </div>
                ${
                  isChecked
                    ? `<div class="instant-feedback ${isCorrectNow ? "ok" : "fail"}">
                        ${getInstantQuestionCheer(isCorrectNow)}
                      </div>`
                    : ""
                }
                ${
                  isChecked && q.explanation
                    ? `<div class="explanation-box"><strong>Giải thích:</strong> ${esc(q.explanation)}</div>`
                    : ""
                }
              </div>`;
            })
            .join("")}

          ${
            !state.result && questionsList.length > 0
              ? `<div style="display:flex;justify-content:flex-end;margin-top:20px;">
                  <button class="btn btn-primary" style="padding:12px 28px;font-size:15px;" onclick="submitExam()">Hoàn thành &amp; Lưu điểm</button>
                </div>`
              : ""
          }
        </div>

        <!-- Bộ đếm đề & điều hướng câu hỏi -->
        <aside class="quiz-sidebar">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:14px;">Bộ đếm câu hỏi</strong>
            <span style="font-size:12px;font-weight:700;color:var(--ocean-700);">${answeredCount}/${totalQuestions} câu</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width:${progressPct}%;"></div>
          </div>
          <p style="font-size:11px;color:var(--slate-500);margin-top:8px;">
            Xanh: Đúng • Đỏ: Sai (Bấm số để chuyển nhanh)
          </p>
          <div class="q-nav-grid">
            ${questionsList
              .map((q, idx) => {
                const selected = state.answers[q.id];
                const rev = reviewMap.get(q.id);
                let navCls = "";
                if (rev) {
                  navCls = rev.isCorrect ? "nav-correct" : "nav-wrong";
                } else if (selected) {
                  navCls = selected === q.correctAnswer ? "nav-correct" : "nav-wrong";
                }
                return `
                <button class="q-nav-btn ${navCls}" onclick="scrollToQuestion(${idx})">
                  ${idx + 1}
                </button>`;
              })
              .join("")}
          </div>
          ${
            !state.result
              ? `<button class="btn btn-primary" style="width:100%;margin-top:16px;" onclick="submitExam()">Hoàn thành (${answeredCount}/${totalQuestions})</button>`
              : `<button class="btn btn-outline" style="width:100%;margin-top:16px;" onclick="navigate('grade', { grade: ${exam.grade} })">← Chọn đề khác</button>`
          }
        </aside>
      </div>
    </main>
    ${renderFooter()}
  `;
}

function scrollToQuestion(idx) {
  const el = document.getElementById("q-card-" + idx);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

// ==========================================================
// 4. STUDENT ACCOUNT MODAL (Đăng nhập / Tạo TK / Gói 1 Kỳ Thi)
// ==========================================================
function buySemesterPass() {
  const db = loadDB();
  const user = getCurrentUser(db);
  if (!user) {
    state.pendingAfterAuth = "buySemesterPass";
    openAuthModal("register");
    return;
  }
  openSepayPayment("SEMESTER", user.id);
}

function openAuthModal(tab = "login") {
  state.authTab = tab;
  renderAuthModalBody();
  document.getElementById("auth-modal").classList.remove("hidden");
}

function closeAuthModal() {
  state.pendingAfterAuth = null;
  document.getElementById("auth-modal").classList.add("hidden");
}

function renderAuthModalBody() {
  const db = loadDB();
  const user = getCurrentUser(db);
  const body = document.getElementById("auth-modal-body");

  if (user && state.authTab === "account") {
    const myLogs = (db.attemptLogs || []).filter(
      (l) => l.userId === user.id || l.studentName === user.name
    );

    body.innerHTML = `
      <span class="badge badge-ocean">Tài khoản học sinh</span>
      <h3 style="margin-top:10px;font-size:19px;font-weight:800;">Xin chào, ${esc(user.name)}</h3>
      <p style="font-size:12px;color:var(--slate-500);">Tên đăng nhập: <strong>${esc(user.username)}</strong></p>

      <div style="margin-top:16px;padding:14px;border-radius:14px;background:var(--slate-50);border:1px solid var(--slate-200);">
        <div style="font-size:12px;font-weight:700;color:var(--slate-600);">Trạng thái gói toàn hệ thống</div>
        ${
          user.semesterPassActive
            ? `<div style="margin-top:6px;font-weight:800;color:var(--emerald-700);">👑 Đã kích hoạt Gói 1 Kỳ Thi (Mở khóa toàn bộ đề)</div>`
            : `<div style="margin-top:6px;font-size:13px;color:var(--slate-700);">Chưa kích hoạt Gói 1 Kỳ Thi.</div>
               <button class="btn btn-primary" style="width:100%;margin-top:10px;" onclick="closeAuthModal(); buySemesterPass();">
                 Mua Gói 1 Kỳ Thi • ${formatVnd(db.settings.semesterPassPrice)}
               </button>`
        }
      </div>

      <div style="margin-top:14px;padding:14px;border-radius:14px;border:1px solid var(--slate-200);">
        <div style="font-size:13px;font-weight:800;">📜 Lịch sử bài đã làm (${myLogs.length})</div>
        ${
          myLogs.length === 0
            ? `<p style="font-size:12px;color:var(--slate-500);margin-top:6px;">Bạn chưa làm bài thi nào.</p>`
            : `<div class="history-list">
                ${myLogs
                  .slice(0, 15)
                  .map(
                    (l) => `
                  <div class="history-item">
                    <div>
                      <div style="font-weight:700;">${esc(l.examTitle)}</div>
                      <div style="font-size:11px;color:var(--slate-500);">${l.correct}/${l.total} câu • ${new Date(l.createdAt).toLocaleDateString("vi-VN")}</div>
                    </div>
                    <strong style="color:var(--ocean-700);">${Number(l.score10).toFixed(1)}đ</strong>
                  </div>`
                  )
                  .join("")}
              </div>`
        }
      </div>

      <div style="margin-top:14px;padding:14px;border-radius:14px;border:1px solid var(--slate-200);">
        <div style="font-size:13px;font-weight:800;">🎟️ Nhập mã kích hoạt từ Admin</div>
        <form onsubmit="redeemVoucherFromModal(event, 'account')" style="display:flex;gap:8px;margin-top:8px;">
          <input id="voucher-input-account" type="text" placeholder="Nhập mã (VD: OS2026)..." style="flex:1;padding:8px 10px;border:1px solid var(--slate-200);border-radius:10px;font-size:13px;text-transform:uppercase;" />
          <button type="submit" class="btn btn-primary btn-sm">Áp dụng</button>
        </form>
      </div>

      <form onsubmit="handleStudentChangePassword(event)" style="margin-top:14px;padding:14px;border-radius:14px;border:1px solid var(--slate-200);display:flex;flex-direction:column;gap:10px;">
        <div style="font-size:13px;font-weight:800;">🔑 Đổi mật khẩu tài khoản</div>
        <div class="field">
          <label>Mật khẩu hiện tại</label>
          <input id="st-old-pass" type="password" required />
        </div>
        <div class="field">
          <label>Mật khẩu mới</label>
          <input id="st-new-pass" type="password" required placeholder="Nhập mật khẩu mới..." />
        </div>
        <button type="submit" class="btn btn-outline btn-sm">Cập nhật mật khẩu</button>
      </form>

      <button class="btn btn-outline" style="width:100%;margin-top:14px;" onclick="studentLogout()">Đăng xuất</button>
    `;
    return;
  }

  const isLogin = state.authTab !== "register";
  body.innerHTML = `
    <span class="badge badge-ocean">Tài khoản OceanStudy</span>
    <h3 style="margin-top:8px;font-size:18px;font-weight:800;">
      ${isLogin ? "Đăng nhập tài khoản" : "Tạo tài khoản mới"}
    </h3>
    <p style="font-size:12px;color:var(--slate-500);margin-top:2px;">
      Tạo tài khoản để mua <strong>Gói 1 Kỳ Thi (${formatVnd(db.settings.semesterPassPrice)})</strong> dùng toàn hệ thống.
    </p>

    <div class="auth-tabs">
      <button class="auth-tab ${isLogin ? "active" : ""}" onclick="state.authTab='login';renderAuthModalBody()">Đăng nhập</button>
      <button class="auth-tab ${!isLogin ? "active" : ""}" onclick="state.authTab='register';renderAuthModalBody()">Tạo tài khoản</button>
    </div>

    ${
      isLogin
        ? `
      <form onsubmit="handleStudentLogin(event)" style="margin-top:14px;display:flex;flex-direction:column;gap:12px;">
        <div class="field">
          <label>Tên đăng nhập / SĐT</label>
          <input id="st-login-user" type="text" required placeholder="VD: huynhthini hoặc 0912345678" />
        </div>
        <div class="field">
          <label>Mật khẩu</label>
          <input id="st-login-pass" type="password" required />
        </div>
        <button type="submit" class="btn btn-primary">Đăng nhập</button>
      </form>`
        : `
      <form onsubmit="handleStudentRegister(event)" style="margin-top:14px;display:flex;flex-direction:column;gap:12px;">
        <div class="field">
          <label>Họ và tên</label>
          <input id="st-reg-name" type="text" required placeholder="VD: Huỳnh Thị Ni" />
        </div>
        <div class="field">
          <label>Tên đăng nhập hoặc SĐT</label>
          <input id="st-reg-user" type="text" required placeholder="VD: huynhthini" />
        </div>
        <div class="field">
          <label>Mật khẩu</label>
          <input id="st-reg-pass" type="password" required placeholder="Ít nhất 4 ký tự" />
        </div>
        <button type="submit" class="btn btn-primary">Tạo tài khoản ngay</button>
      </form>`
    }
  `;
}

function handleStudentRegister(e) {
  e.preventDefault();
  const db = loadDB();
  const name = document.getElementById("st-reg-name").value.trim();
  const username = document.getElementById("st-reg-user").value.trim();
  const password = document.getElementById("st-reg-pass").value;

  if ((db.users || []).some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    alert("Tên đăng nhập / SĐT này đã tồn tại!");
    return;
  }

  const newUser = {
    id: "usr_" + Date.now(),
    name,
    username,
    passwordHash: sha256Hex(password),
    semesterPassActive: false,
    semesterPassPaidAt: null,
  };
  db.users.push(newUser);
  saveDB(db);
  localStorage.setItem(STUDENT_SESSION_KEY, newUser.id);
  syncToGoogleAppsScript(db, {
    action: "saveUser",
    name: newUser.name,
    username: newUser.username,
    password,
    note: "Đăng ký mới",
  });

  const nextAction = state.pendingAfterAuth;
  closeAuthModal();
  render();
  if (nextAction === "buySemesterPass") {
    buySemesterPass();
  }
}

function handleStudentLogin(e) {
  e.preventDefault();
  const db = loadDB();
  const username = document.getElementById("st-login-user").value.trim();
  const password = document.getElementById("st-login-pass").value;

  const passHash = sha256Hex(password);
  const user = (db.users || []).find(
    (u) =>
      u.username.toLowerCase() === username.toLowerCase() &&
      (u.passwordHash === passHash || u.password === password)
  );
  if (!user) {
    alert("Sai tên đăng nhập hoặc mật khẩu!");
    return;
  }

  localStorage.setItem(STUDENT_SESSION_KEY, user.id);
  const nextAction = state.pendingAfterAuth;
  closeAuthModal();
  render();
  if (nextAction === "buySemesterPass") {
    buySemesterPass();
  }
}

function studentLogout() {
  localStorage.removeItem(STUDENT_SESSION_KEY);
  closeAuthModal();
  render();
}

function handleStudentChangePassword(e) {
  e.preventDefault();
  const db = loadDB();
  const user = getCurrentUser(db);
  if (!user) return;
  const oldPass = document.getElementById("st-old-pass").value;
  const newPass = document.getElementById("st-new-pass").value;

  const oldHash = sha256Hex(oldPass);
  if (user.passwordHash !== oldHash && user.password !== oldPass) {
    alert("Mật khẩu hiện tại không đúng!");
    return;
  }
  if (newPass.length < 4) {
    alert("Mật khẩu mới phải có ít nhất 4 ký tự!");
    return;
  }
  user.passwordHash = sha256Hex(newPass);
  delete user.password;
  saveDB(db);
  syncToGoogleAppsScript(db, {
    action: "saveUser",
    name: user.name,
    username: user.username,
    password: newPass,
    note: "Đổi mật khẩu",
  });
  alert("Đã đổi mật khẩu thành công!");
  renderAuthModalBody();
}

// ==========================================================
// 5. SEPAY QR MODAL
// ==========================================================
function openSepayPayment(type, targetId) {
  const db = loadDB();
  let title = "";
  let amount = db.settings.defaultExamPrice;

  if (type === "EXAM") {
    const exam = db.exams.find((e) => e.id === targetId);
    if (!exam) return;
    title = `Mở khóa đề: ${exam.title}`;
    amount = exam.price;
  } else if (type === "BUNDLE") {
    const bundle = db.bundles.find((b) => b.id === targetId);
    if (!bundle) return;
    title = bundle.title;
    amount = bundle.price;
  } else if (type === "SEMESTER") {
    const user = (db.users || []).find((u) => u.id === targetId);
    if (!user) return;
    title = `${db.settings.semesterPassLabel} (${user.username})`;
    amount = db.settings.semesterPassPrice;
  }

  const orderCode =
    (db.settings.orderPrefix || "OS").toUpperCase() +
    String(Math.floor(100000 + Math.random() * 900000));

  const order = {
    id: "pay_" + Date.now(),
    orderCode,
    type,
    targetId,
    title,
    amount,
    status: "PENDING",
    createdAt: new Date().toISOString(),
  };

  db.payments.unshift(order);
  saveDB(db);
  state.pendingOrder = order;

  syncToGoogleAppsScript(db, {
    action: "createOrder",
    orderCode: order.orderCode,
    title: order.title,
    amount: order.amount,
  });

  startSepayOrderPolling(order.id, order.orderCode, order.amount);

  const qrUrl = `https://qr.sepay.vn/img?acc=${encodeURIComponent(
    db.settings.bankAccount
  )}&bank=${encodeURIComponent(db.settings.bankCode)}&amount=${amount}&des=${encodeURIComponent(
    orderCode
  )}&template=compact`;

  const body = document.getElementById("sepay-modal-body");
  body.innerHTML = `
    <span class="badge badge-ocean">Thanh toán VietQR SePay</span>
    <h3 style="margin-top:10px;font-size:17px;font-weight:800;">${esc(title)}</h3>

    <div class="qr-box">
      <img src="${qrUrl}" alt="VietQR SePay" />
      <p style="font-size:11px;color:var(--slate-500);margin-top:6px;">Quét mã bằng App Ngân hàng bất kỳ</p>
    </div>

    <div class="bank-info">
      <div class="bank-row"><span>Ngân hàng</span><strong>${esc(db.settings.bankCode)}</strong></div>
      <div class="bank-row"><span>Chủ tài khoản</span><strong>${esc(db.settings.bankAccountName)}</strong></div>
      <div class="bank-row"><span>Số tài khoản</span><strong>${esc(db.settings.bankAccount)}</strong></div>
      <div class="bank-row"><span>Số tiền</span><strong style="color:var(--rose-600);">${formatVnd(amount)}</strong></div>
      <div class="bank-row"><span>Nội dung CK</span><strong style="background:#fef3c7;padding:1px 8px;border-radius:6px;font-family:monospace;">${orderCode}</strong></div>
    </div>

    <div style="margin-top:14px;padding:12px;border-radius:12px;background:var(--ocean-50);border:1px solid var(--ocean-200);">
      <label style="display:block;font-size:12px;font-weight:700;color:var(--ocean-700);margin-bottom:6px;">
        🎟️ Có mã kích hoạt từ Admin? Nhập để mở khóa ngay:
      </label>
      <form onsubmit="redeemVoucherFromModal(event, 'sepay')" style="display:flex;gap:6px;">
        <input id="voucher-input-sepay" type="text" placeholder="Nhập mã kích hoạt..." style="flex:1;padding:7px 10px;border:1px solid var(--slate-200);border-radius:9px;font-size:12px;text-transform:uppercase;background:#fff;" />
        <button type="submit" class="btn btn-primary btn-sm">Mở khóa</button>
      </form>
    </div>

    <div style="margin-top:14px;padding:12px;border-radius:12px;background:var(--slate-50);border:1px dashed var(--slate-400);">
      <label style="display:block;font-size:12px;font-weight:700;color:var(--slate-700);margin-bottom:6px;">
        📷 Gửi ảnh bill đã chuyển khoản (tuỳ chọn — lưu lên Google Drive)
      </label>
      <input id="receipt-file-input" type="file" accept="image/*" onchange="handleReceiptUpload(event, '${order.id}')" style="font-size:12px;width:100%;" />
      <div id="receipt-upload-status" style="font-size:11px;color:var(--emerald-700);margin-top:4px;"></div>
    </div>

    <div style="margin-top:14px;display:flex;flex-direction:column;gap:8px;">
      <div id="sepay-poll-status" style="font-size:12px;color:var(--ocean-700);font-weight:700;text-align:center;">
        ⏳ Đang chờ SePay xác nhận tiền về tự động...
      </div>
      <button class="btn btn-primary" onclick="checkSepayOrderNow('${order.id}', '${order.orderCode}', ${order.amount})">
        🔄 Kiểm tra giao dịch ngay
      </button>
      <button class="btn btn-outline btn-sm" onclick="requestAdminPaymentReview('${order.id}')">
        📩 Đã chuyển khoản chưa thấy phản hồi? Gửi Admin duyệt
      </button>
    </div>
  `;

  document.getElementById("sepay-modal").classList.remove("hidden");
}

let sepayPollTimer = null;

function stopSepayOrderPolling() {
  if (sepayPollTimer) {
    clearInterval(sepayPollTimer);
    sepayPollTimer = null;
  }
}

function fetchOrderStatusJsonp(url, orderCode, amount) {
  return new Promise((resolve, reject) => {
    const cbName = "__sepayCb_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
    const script = document.createElement("script");
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Timeout"));
    }, 8000);

    function cleanup() {
      clearTimeout(timer);
      delete window[cbName];
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[cbName] = (data) => {
      cleanup();
      resolve(data);
    };

    const sep = url.includes("?") ? "&" : "?";
    script.src = `${url}${sep}action=checkOrder&orderCode=${encodeURIComponent(
      orderCode
    )}&amount=${Number(amount || 0)}&callback=${cbName}`;
    script.onerror = () => {
      cleanup();
      reject(new Error("Network error"));
    };
    document.head.appendChild(script);
  });
}

function startSepayOrderPolling(paymentId, orderCode, amount) {
  stopSepayOrderPolling();
  const db = loadDB();
  const url = db.settings?.sepayWebhookUrl || db.settings?.googleScriptUrl;
  if (!url) return;

  sepayPollTimer = setInterval(async () => {
    try {
      const data = await fetchOrderStatusJsonp(url, orderCode, amount);
      if (data && data.status === "PAID") {
        stopSepayOrderPolling();
        handleSepayPaidSuccess(paymentId);
      }
    } catch {
      // ignore transient network errors
    }
  }, 3000);
}

async function checkSepayOrderNow(paymentId, orderCode, amount) {
  const statusEl = document.getElementById("sepay-poll-status");
  if (statusEl) statusEl.textContent = "⏳ Đang kiểm tra trạng thái từ SePay...";

  const db = loadDB();
  const localOrder = db.payments.find((p) => p.id === paymentId);
  if (localOrder?.status === "PAID") {
    stopSepayOrderPolling();
    handleSepayPaidSuccess(paymentId);
    return;
  }

  const url = db.settings?.sepayWebhookUrl || db.settings?.googleScriptUrl;
  if (!url) {
    if (statusEl) {
      statusEl.textContent = "⚠️ Chưa kết nối Webhook SePay. Vui lòng gửi yêu cầu Admin duyệt.";
    }
    return;
  }

  try {
    const data = await fetchOrderStatusJsonp(url, orderCode, amount);
    if (data && data.status === "PAID") {
      stopSepayOrderPolling();
      handleSepayPaidSuccess(paymentId);
    } else if (statusEl) {
      statusEl.textContent =
        "⏳ SePay chưa ghi nhận giao dịch. Nếu đã chuyển khoản, bạn có thể bấm Gửi Admin duyệt bên dưới.";
    }
  } catch {
    if (statusEl) {
      statusEl.textContent =
        "⚠️ Chưa kết nối được Google Apps Script (hãy chắc chắn đã Triển khai Phiên bản mới). Hoặc bấm Gửi Admin duyệt bên dưới.";
    }
  }
}

function requestAdminPaymentReview(paymentId) {
  const db = loadDB();
  const p = db.payments.find((x) => x.id === paymentId);
  if (!p) return;

  const identity = getChatIdentity(db);
  const msgText = `Yêu cầu duyệt đơn ${p.orderCode} (${p.title} - ${formatVnd(p.amount)}): Đã chuyển khoản nhưng chưa thấy SePay phản hồi.`;

  db.supportMessages.unshift({
    id: "sup_" + Date.now(),
    senderKey: identity.senderKey,
    senderName: identity.senderName,
    message: msgText,
    thread: [{ role: "user", text: msgText, time: new Date().toISOString() }],
    status: "NEW",
    createdAt: new Date().toISOString(),
  });
  saveDB(db);

  const statusEl = document.getElementById("sepay-poll-status");
  if (statusEl) {
    statusEl.style.color = "var(--emerald-700)";
    statusEl.textContent =
      "✓ Đã gửi yêu cầu tới Admin! Admin sẽ kiểm tra và duyệt đơn cho bạn sớm nhất.";
  }
  renderChatbot();
}

function closeSepayModal() {
  stopSepayOrderPolling();
  document.getElementById("sepay-modal").classList.add("hidden");
}

function completePaymentInDB(paymentId) {
  const db = loadDB();
  const p = db.payments.find((x) => x.id === paymentId);
  if (!p) return;
  p.status = "PAID";
  if (p.type === "EXAM" && !db.unlockedExams.includes(p.targetId)) {
    db.unlockedExams.push(p.targetId);
  }
  if (p.type === "BUNDLE" && !db.unlockedBundles.includes(p.targetId)) {
    db.unlockedBundles.push(p.targetId);
  }
  if (p.type === "SEMESTER") {
    const user = (db.users || []).find((u) => u.id === p.targetId);
    if (user) {
      user.semesterPassActive = true;
      user.semesterPassPaidAt = new Date().toISOString();
    }
  }
  saveDB(db);
}

function handleSepayPaidSuccess(paymentId) {
  completePaymentInDB(paymentId);
  playQuizSound("finish");

  const db = loadDB();
  const p = db.payments.find((x) => x.id === paymentId);
  const body = document.getElementById("sepay-modal-body");

  if (body && !document.getElementById("sepay-modal").classList.contains("hidden")) {
    body.innerHTML = `
      <div style="text-align:center;padding:24px 8px;">
        <div style="font-size:48px;">🎉</div>
        <h3 style="margin-top:10px;font-size:20px;font-weight:800;color:var(--emerald-700);">
          Thanh toán thành công!
        </h3>
        <p style="margin-top:6px;font-size:13px;color:var(--slate-600);">
          Đã tự động kích hoạt: <strong>${esc(p?.title || "Gói học tập")}</strong>
        </p>
        <p style="margin-top:8px;font-size:12px;color:var(--ocean-700);font-weight:700;">
          ⏳ Đang tự động chuyển bạn vào gói...
        </p>
      </div>
    `;
  }

  setTimeout(() => {
    closeSepayModal();
    if (!p) {
      render();
      return;
    }

    if (p.type === "EXAM") {
      startExam(p.targetId);
    } else if (p.type === "BUNDLE") {
      const bundle = db.bundles.find((b) => b.id === p.targetId);
      if (bundle) {
        navigate("grade", { grade: bundle.grade, subjectFilter: bundle.subject });
      } else {
        render();
      }
    } else if (p.type === "SEMESTER") {
      if (state.view === "exam" && state.examId) {
        startExam(state.examId);
      } else if (state.view === "grade") {
        render();
      } else {
        navigate("grade", { grade: 12, subjectFilter: "ALL" });
      }
    } else {
      render();
    }
  }, 1400);
}

function simulateSepaySuccess(paymentId) {
  handleSepayPaidSuccess(paymentId);
}

// ==========================================================
// 6. ADMIN LOGIN & ADMIN PORTAL
// ==========================================================
function openAdmin() {
  if (localStorage.getItem(ADMIN_SESSION_KEY) === "1") {
    navigate("admin", { adminTab: "overview" });
  } else {
    navigate("adminLogin");
  }
}

function renderAdminLogin() {
  return `
    <div class="container">
      <div class="login-card">
        <button class="btn btn-outline btn-sm" onclick="navigate('home')">← Về trang học sinh</button>
        <h2 style="margin-top:18px;font-size:22px;font-weight:800;">🔒 Đăng nhập Admin</h2>
        <p style="font-size:12px;color:var(--slate-500);margin-top:4px;">Quản trị hệ thống OceanStudy Mini</p>

        <form onsubmit="handleAdminLogin(event)" style="margin-top:18px;display:flex;flex-direction:column;gap:12px;">
          <div class="field">
            <label>Tên đăng nhập</label>
            <input id="adm-user" type="text" placeholder="Nhập tên đăng nhập" autocomplete="username" required />
          </div>
          <div class="field">
            <label>Mật khẩu</label>
            <input id="adm-pass" type="password" placeholder="Nhập mật khẩu" autocomplete="current-password" required />
          </div>
          <button type="submit" class="btn btn-primary" style="margin-top:4px;">Vào hệ thống</button>
        </form>
      </div>
    </div>
  `;
}

function handleAdminLogin(e) {
  e.preventDefault();
  const db = loadDB();
  const u = document.getElementById("adm-user").value.trim();
  const p = document.getElementById("adm-pass").value;
  const pHash = sha256Hex(p);
  if (
    u === db.settings.adminUsername &&
    (pHash === db.settings.adminPasswordHash || p === db.settings.adminPassword)
  ) {
    localStorage.setItem(ADMIN_SESSION_KEY, "1");
    navigate("admin", { adminTab: "overview" });
  } else {
    alert("Sai tên đăng nhập hoặc mật khẩu!");
  }
}

function adminLogout() {
  localStorage.removeItem(ADMIN_SESSION_KEY);
  navigate("home");
}

function renderAdminPage() {
  const db = loadDB();
  const unreadSupport = (db.supportMessages || []).filter((m) => m.status === "NEW").length;
  let content = "";
  if (state.adminTab === "overview") content = renderAdminOverview(db);
  else if (state.adminTab === "exams") content = renderAdminExams(db);
  else if (state.adminTab === "editExam") content = renderAdminEditExam(db);
  else if (state.adminTab === "users") content = renderAdminUsers(db);
  else if (state.adminTab === "vouchers") content = renderAdminVouchers(db);
  else if (state.adminTab === "payments") content = renderAdminPayments(db);
  else if (state.adminTab === "chatbot") content = renderAdminChatbot(db);
  else if (state.adminTab === "settings") content = renderAdminSettings(db);

  return `
    <header class="topbar">
      <div class="topbar-inner">
        <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">
          <a class="brand" onclick="navigate('admin', { adminTab: 'overview' })">
            <div class="brand-icon">OS</div>
            <span class="brand-name">Admin</span>
          </a>
          <div class="admin-tabs">
            <button class="admin-tab ${state.adminTab === "overview" ? "active" : ""}" onclick="navigate('admin', { adminTab: 'overview' })">Tổng quan</button>
            <button class="admin-tab ${state.adminTab === "exams" || state.adminTab === "editExam" ? "active" : ""}" onclick="navigate('admin', { adminTab: 'exams' })">Quản lý đề</button>
            <button class="admin-tab ${state.adminTab === "users" ? "active" : ""}" onclick="navigate('admin', { adminTab: 'users' })">Thành viên</button>
            <button class="admin-tab ${state.adminTab === "vouchers" ? "active" : ""}" onclick="navigate('admin', { adminTab: 'vouchers' })">Tạo mã</button>
            <button class="admin-tab ${state.adminTab === "payments" ? "active" : ""}" onclick="navigate('admin', { adminTab: 'payments' })">Thanh toán</button>
            <button class="admin-tab ${state.adminTab === "chatbot" ? "active" : ""}" onclick="navigate('admin', { adminTab: 'chatbot' })">
              Chatbot ${unreadSupport > 0 ? `<span class="badge badge-rose" style="padding:1px 6px;font-size:10px;">${unreadSupport}</span>` : ""}
            </button>
            <button class="admin-tab ${state.adminTab === "settings" ? "active" : ""}" onclick="navigate('admin', { adminTab: 'settings' })">Cài đặt hệ thống</button>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" onclick="syncFromCloud(true)" title="Đồng bộ giữa máy tính & điện thoại">☁️ Đồng bộ</button>
          <button class="btn btn-outline btn-sm" onclick="navigate('home')">Trang học sinh ↗</button>
          <button class="btn btn-outline btn-sm" onclick="adminLogout()">Đăng xuất</button>
        </div>
      </div>
    </header>
    <main class="page-section">${content}</main>
  `;
}

function renderAdminOverview(db) {
  const paid = db.payments.filter((p) => p.status === "PAID");
  const revenue = paid.reduce((s, p) => s + Number(p.amount), 0);
  const totalAttempts = db.attemptLogs.length;

  return `
    <h1 style="font-size:22px;font-weight:800;">Tổng quan hệ thống</h1>
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Tổng doanh thu</div>
        <div class="stat-val" style="color:var(--emerald-600);">${formatVnd(revenue)}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Đơn đã thanh toán</div>
        <div class="stat-val">${paid.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Tổng số đề thi</div>
        <div class="stat-val">${db.exams.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Tài khoản học sinh</div>
        <div class="stat-val">${(db.users || []).length}</div>
      </div>
    </div>

    <h2 style="margin-top:28px;font-size:16px;font-weight:800;">Lượt làm bài gần đây (${totalAttempts})</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Đề thi</th><th>Khối / Môn</th><th>Kết quả</th><th>Thời gian</th></tr></thead>
        <tbody>
          ${
            db.attemptLogs.length === 0
              ? `<tr><td colspan="4" style="color:var(--slate-500);text-align:center;">Chưa có lượt làm bài nào.</td></tr>`
              : db.attemptLogs
                  .slice(0, 10)
                  .map(
                    (a) => `
                  <tr>
                    <td><strong>${esc(a.examTitle)}</strong></td>
                    <td>Khối ${a.grade} • ${esc(a.subject)}</td>
                    <td><strong>${a.correct}/${a.total} câu</strong></td>
                    <td style="color:var(--slate-500);">${new Date(a.createdAt).toLocaleString("vi-VN")}</td>
                  </tr>`
                  )
                  .join("")
          }
        </tbody>
      </table>
    </div>
  `;
}

function renderAdminExams(db) {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
      <div>
        <h1 style="font-size:22px;font-weight:800;">Quản lý đề thi</h1>
        <p style="font-size:12px;color:var(--slate-500);">Tạo đề mới, chỉnh giá từng đề và soạn câu hỏi</p>
      </div>
      <button class="btn btn-primary" onclick="createNewExam()">+ Tạo đề mới</button>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Tên đề</th><th>Khối / Môn</th><th>Số câu</th><th>Giá lẻ</th><th>Trạng thái</th><th style="text-align:right;">Thao tác</th></tr>
        </thead>
        <tbody>
          ${db.exams
            .map(
              (ex) => `
            <tr>
              <td><strong>${esc(ex.title)}</strong></td>
              <td>Khối ${ex.grade} • ${esc(ex.subject)}</td>
              <td>${ex.questions.length} câu</td>
              <td><strong style="color:var(--ocean-700);">${formatVnd(ex.price)}</strong></td>
              <td>
                <button class="badge ${ex.isPublished ? "badge-emerald" : "badge-slate"}" style="border:none;" onclick="togglePublishExam('${ex.id}')">
                  ${ex.isPublished ? "Đang mở" : "Đang ẩn"}
                </button>
              </td>
              <td style="text-align:right;">
                <button class="btn btn-outline btn-sm" onclick="navigate('admin', { adminTab: 'editExam', editingExamId: '${ex.id}' })">Sửa & Câu hỏi</button>
                <button class="btn btn-sm" style="background:var(--rose-50);color:var(--rose-700);" onclick="deleteExam('${ex.id}')">Xóa</button>
              </td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function createNewExam() {
  const db = loadDB();
  const newExam = {
    id: "ex_" + Date.now(),
    title: "Đề thi mới",
    description: "",
    grade: 12,
    subject: "Toán",
    durationMinutes: 45,
    price: db.settings.defaultExamPrice,
    isPublished: true,
    questions: [
      {
        id: "q_" + Date.now(),
        content: "Câu hỏi mẫu số 1?",
        optionA: "Đáp án A",
        optionB: "Đáp án B",
        optionC: "Đáp án C",
        optionD: "Đáp án D",
        correctAnswer: "A",
        explanation: "",
      },
    ],
  };
  db.exams.unshift(newExam);
  saveDB(db);
  navigate("admin", { adminTab: "editExam", editingExamId: newExam.id });
}

function togglePublishExam(id) {
  const db = loadDB();
  const ex = db.exams.find((e) => e.id === id);
  if (ex) {
    ex.isPublished = !ex.isPublished;
    saveDB(db);
    render();
  }
}

function deleteExam(id) {
  if (!confirm("Xóa đề thi này?")) return;
  const db = loadDB();
  db.exams = db.exams.filter((e) => e.id !== id);
  saveDB(db);
  render();
}

function renderAdminEditExam(db) {
  const ex = db.exams.find((e) => e.id === state.editingExamId);
  if (!ex) return `<p>Không tìm thấy đề.</p>`;

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
      <button class="btn btn-outline btn-sm" onclick="navigate('admin', { adminTab: 'exams' })">← Danh sách đề</button>
      <button class="btn btn-primary" onclick="saveExamEdit('${ex.id}')">💾 Lưu đề thi</button>
    </div>

    <div class="card" style="margin-top:16px;">
      <div class="form-grid">
        <div class="field" style="grid-column: span 2;">
          <label>Tên đề thi</label>
          <input id="ed-title" type="text" value="${esc(ex.title)}" />
        </div>
        <div class="field">
          <label>Khối</label>
          <select id="ed-grade">
            <option value="10" ${ex.grade === 10 ? "selected" : ""}>Khối 10</option>
            <option value="11" ${ex.grade === 11 ? "selected" : ""}>Khối 11</option>
            <option value="12" ${ex.grade === 12 ? "selected" : ""}>Khối 12</option>
          </select>
        </div>
        <div class="field">
          <label>Môn học</label>
          <select id="ed-subject">
            ${ALL_SUBJECTS.map((s) => `<option value="${esc(s)}" ${ex.subject === s ? "selected" : ""}>${esc(s)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label>Thời gian (phút)</label>
          <input id="ed-duration" type="number" value="${ex.durationMinutes}" />
        </div>
        <div class="field">
          <label>Giá mở khóa đề (VNĐ)</label>
          <input id="ed-price" type="number" value="${ex.price}" />
        </div>
        <div class="field" style="grid-column: span 2;">
          <label>Mô tả ngắn</label>
          <input id="ed-desc" type="text" value="${esc(ex.description || "")}" />
        </div>
        <div class="field" style="grid-column: span 2;">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
            <input id="ed-shuffle" type="checkbox" style="width:auto;" ${ex.shuffleQuestions !== false ? "checked" : ""} />
            Trộn thứ tự câu hỏi mỗi lần học sinh vào làm bài
          </label>
        </div>
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:24px;flex-wrap:wrap;gap:10px;">
      <h2 style="font-size:17px;font-weight:800;">Câu hỏi (${ex.questions.length} câu)</h2>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-outline btn-sm" onclick="toggleJsonImport()">📋 Dán code JSON từ Gemini</button>
        <button class="btn btn-outline btn-sm" onclick="addQuestionToExam('${ex.id}', 'MCQ')">+ Thêm câu A/B/C/D</button>
        <button class="btn btn-outline btn-sm" onclick="addQuestionToExam('${ex.id}', 'TF')">+ Thêm câu Đúng/Sai</button>
      </div>
    </div>

    <div id="json-import-box" class="card hidden" style="margin-top:12px;border-color:var(--ocean-500);">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <strong style="font-size:14px;">Dán mảng JSON câu hỏi vào đây</strong>
        <button type="button" class="btn btn-outline btn-sm" onclick="copyGeminiPrompt()">📄 Copy mẫu câu lệnh cho Gemini</button>
      </div>
      <p style="font-size:12px;color:var(--slate-500);">
        Hỗ trợ các trường: <code>content, optionA, optionB, optionC, optionD, correctAnswer, explanation</code>
      </p>
      <textarea id="json-import-text" rows="5" placeholder='[{"content":"1+1=?","optionA":"1","optionB":"2","optionC":"3","optionD":"4","correctAnswer":"B","explanation":"1+1=2"}]' style="width:100%;padding:10px;border:1px solid var(--slate-200);border-radius:10px;font-family:monospace;font-size:12px;"></textarea>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn btn-primary btn-sm" onclick="importQuestionsFromJson('${ex.id}')">✓ Nạp câu hỏi vào đề</button>
        <button type="button" class="btn btn-outline btn-sm" onclick="toggleJsonImport()">Đóng</button>
      </div>
    </div>

    <div style="margin-top:14px;">
      ${ex.questions
        .map((q, idx) => {
          const isTf = q.type === "TF";
          return `
        <div class="card" style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:10px;">
              <strong style="color:var(--ocean-700);">Câu ${idx + 1}</strong>
              <select class="q-type" onchange="changeQuestionType('${ex.id}', ${idx}, this.value)" style="padding:4px 8px;border-radius:8px;border:1px solid var(--slate-200);font-size:12px;font-weight:700;">
                <option value="MCQ" ${!isTf ? "selected" : ""}>Trắc nghiệm A/B/C/D</option>
                <option value="TF" ${isTf ? "selected" : ""}>Đúng / Sai</option>
              </select>
            </div>
            <button class="btn btn-sm" style="background:var(--rose-50);color:var(--rose-700);" onclick="removeQuestionFromExam('${ex.id}', ${idx})">Xóa câu</button>
          </div>
          <div class="field">
            <label>Nội dung câu hỏi (hỗ trợ công thức Toán $...$)</label>
            <textarea class="q-content" rows="2">${esc(q.content)}</textarea>
          </div>
          <div class="field">
            <label>Link ảnh minh họa (tuỳ chọn)</label>
            <input class="q-img" type="url" placeholder="https://..." value="${esc(q.imageUrl || "")}" />
          </div>
          <div class="form-grid ${isTf ? "hidden" : ""}">
            <div class="field"><label>Đáp án A</label><input class="q-a" value="${esc(q.optionA)}" /></div>
            <div class="field"><label>Đáp án B</label><input class="q-b" value="${esc(q.optionB)}" /></div>
            <div class="field"><label>Đáp án C</label><input class="q-c" value="${esc(q.optionC)}" /></div>
            <div class="field"><label>Đáp án D</label><input class="q-d" value="${esc(q.optionD)}" /></div>
          </div>
          <div class="form-grid">
            <div class="field">
              <label>Đáp án đúng</label>
              <select class="q-correct">
                ${
                  isTf
                    ? `
                  <option value="ĐÚNG" ${q.correctAnswer === "ĐÚNG" ? "selected" : ""}>Đúng</option>
                  <option value="SAI" ${q.correctAnswer === "SAI" ? "selected" : ""}>Sai</option>
                `
                    : ["A", "B", "C", "D"]
                        .map(
                          (o) =>
                            `<option value="${o}" ${q.correctAnswer === o ? "selected" : ""}>${o}</option>`
                        )
                        .join("")
                }
              </select>
            </div>
            <div class="field" style="grid-column: span 2;">
              <label>Giải thích (tuỳ chọn)</label>
              <input class="q-exp" value="${esc(q.explanation || "")}" />
            </div>
          </div>
        </div>`;
        })
        .join("")}
    </div>
  `;
}

function collectQuestionsFromDOM(existingQuestions) {
  const types = document.querySelectorAll(".q-type");
  const contents = document.querySelectorAll(".q-content");
  const imgs = document.querySelectorAll(".q-img");
  const as = document.querySelectorAll(".q-a");
  const bs = document.querySelectorAll(".q-b");
  const cs = document.querySelectorAll(".q-c");
  const ds = document.querySelectorAll(".q-d");
  const corrects = document.querySelectorAll(".q-correct");
  const exps = document.querySelectorAll(".q-exp");

  const list = [];
  for (let i = 0; i < contents.length; i++) {
    list.push({
      id: existingQuestions[i]?.id || "q_" + Date.now() + "_" + i,
      type: types[i]?.value || "MCQ",
      content: contents[i].value,
      imageUrl: imgs[i]?.value.trim() || "",
      optionA: as[i]?.value || "",
      optionB: bs[i]?.value || "",
      optionC: cs[i]?.value || "",
      optionD: ds[i]?.value || "",
      correctAnswer: corrects[i].value,
      explanation: exps[i].value,
    });
  }
  return list;
}

function changeQuestionType(examId, idx, newType) {
  const db = loadDB();
  const ex = db.exams.find((e) => e.id === examId);
  if (!ex) return;
  ex.questions = collectQuestionsFromDOM(ex.questions);
  if (ex.questions[idx]) {
    ex.questions[idx].type = newType;
    ex.questions[idx].correctAnswer = newType === "TF" ? "ĐÚNG" : "A";
  }
  saveDB(db);
  render();
}

function saveExamEdit(examId) {
  const db = loadDB();
  const ex = db.exams.find((e) => e.id === examId);
  if (!ex) return;

  ex.title = document.getElementById("ed-title").value.trim() || "Đề chưa đặt tên";
  ex.grade = Number(document.getElementById("ed-grade").value);
  ex.subject = document.getElementById("ed-subject").value.trim() || "Toán";
  ex.durationMinutes = Number(document.getElementById("ed-duration").value) || 45;
  ex.price = Number(document.getElementById("ed-price").value) || 10000;
  ex.description = document.getElementById("ed-desc").value.trim();
  ex.shuffleQuestions = Boolean(document.getElementById("ed-shuffle")?.checked);
  ex.questions = collectQuestionsFromDOM(ex.questions);

  saveDB(db);
  alert("Đã lưu đề thi thành công!");
  render();
}

function addQuestionToExam(examId, qType = "MCQ") {
  const db = loadDB();
  const ex = db.exams.find((e) => e.id === examId);
  if (!ex) return;
  ex.questions = collectQuestionsFromDOM(ex.questions);
  ex.questions.push({
    id: "q_" + Date.now(),
    type: qType,
    content: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctAnswer: qType === "TF" ? "ĐÚNG" : "A",
    explanation: "",
  });
  saveDB(db);
  render();
}

function toggleJsonImport() {
  const box = document.getElementById("json-import-box");
  if (box) box.classList.toggle("hidden");
}

function copyGeminiPrompt() {
  const prompt = `Hãy quét toàn bộ câu hỏi trong tài liệu này và trả về đúng 1 mảng JSON (không giải thích thêm) với cấu trúc:
[
  {
    "type": "MCQ",
    "content": "Nội dung câu hỏi 4 lựa chọn",
    "optionA": "Đáp án A",
    "optionB": "Đáp án B",
    "optionC": "Đáp án C",
    "optionD": "Đáp án D",
    "correctAnswer": "A",
    "explanation": "Giải thích ngắn gọn"
  },
  {
    "type": "TF",
    "content": "Nội dung câu hỏi Đúng/Sai",
    "correctAnswer": "ĐÚNG",
    "explanation": "Giải thích ngắn gọn"
  }
]`;
  navigator.clipboard.writeText(prompt);
  alert("Đã sao chép câu lệnh mẫu (hỗ trợ cả A/B/C/D và Đúng/Sai)!");
}

function importQuestionsFromJson(examId) {
  const raw = document.getElementById("json-import-text")?.value || "";
  try {
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed)) {
      alert("Dữ liệu phải là một mảng JSON [...]");
      return;
    }
    const db = loadDB();
    const ex = db.exams.find((e) => e.id === examId);
    if (!ex) return;

    ex.questions = collectQuestionsFromDOM(ex.questions);
    const mapped = parsed.map((q, idx) => {
      const isTf = String(q.type || "").toUpperCase() === "TF";
      let ans = String(q.correctAnswer || (isTf ? "ĐÚNG" : "A")).trim().toUpperCase();
      if (isTf) {
        ans = ["ĐÚNG", "DUNG", "TRUE", "T", "Đ"].includes(ans) ? "ĐÚNG" : "SAI";
      }
      return {
        id: "q_" + Date.now() + "_" + idx,
        type: isTf ? "TF" : "MCQ",
        content: String(q.content || ""),
        imageUrl: String(q.imageUrl || ""),
        optionA: String(q.optionA || ""),
        optionB: String(q.optionB || ""),
        optionC: String(q.optionC || ""),
        optionD: String(q.optionD || ""),
        correctAnswer: ans,
        explanation: String(q.explanation || ""),
      };
    });
    ex.questions.push(...mapped);
    saveDB(db);
    alert(`Đã nạp thành công ${mapped.length} câu hỏi vào đề!`);
    render();
  } catch {
    alert("Code JSON chưa đúng định dạng. Bạn kiểm tra lại dấu ngoặc nhé!");
  }
}

function removeQuestionFromExam(examId, idx) {
  const db = loadDB();
  const ex = db.exams.find((e) => e.id === examId);
  if (!ex) return;
  ex.questions = collectQuestionsFromDOM(ex.questions);
  ex.questions.splice(idx, 1);
  saveDB(db);
  render();
}

function renderAdminPayments(db) {
  return `
    <h1 style="font-size:22px;font-weight:800;">Theo dõi thanh toán</h1>
    <p style="font-size:12px;color:var(--slate-500);">Các đơn tạo từ mã QR SePay của học sinh</p>

    <div class="table-wrap">
      <table>
        <thead><tr><th>Mã đơn</th><th>Nội dung mở khóa</th><th>Số tiền</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
        <tbody>
          ${
            db.payments.length === 0
              ? `<tr><td colspan="5" style="text-align:center;color:var(--slate-500);">Chưa có đơn thanh toán nào.</td></tr>`
              : db.payments
                  .map(
                    (p) => `
                  <tr>
                    <td><strong style="font-family:monospace;">${esc(p.orderCode)}</strong></td>
                    <td>${esc(p.title)}</td>
                    <td><strong>${formatVnd(p.amount)}</strong></td>
                    <td>
                      <span class="badge ${p.status === "PAID" ? "badge-emerald" : "badge-amber"}">
                        ${p.status === "PAID" ? "Đã thanh toán" : "Chờ CK"}
                      </span>
                    </td>
                    <td>
                      ${
                        p.receiptImage
                          ? `<button class="btn btn-outline btn-sm" onclick="viewReceiptImage('${p.id}')">🖼️ Xem bill</button>`
                          : ""
                      }
                      ${
                        p.status === "PENDING"
                          ? `<button class="btn btn-success btn-sm" onclick="adminApprovePayment('${p.id}')">✓ Duyệt đơn (Đã nhận tiền)</button>`
                          : ""
                      }
                      <button class="btn btn-sm" style="background:var(--rose-50);color:var(--rose-700);" onclick="adminDeletePayment('${p.id}')">Xóa</button>
                    </td>
                  </tr>`
                  )
                  .join("")
          }
        </tbody>
      </table>
    </div>
  `;
}

function adminApprovePayment(paymentId) {
  completePaymentInDB(paymentId);
  render();
}

function adminDeletePayment(paymentId) {
  if (!confirm("Xóa giao dịch này khỏi lịch sử?")) return;
  const db = loadDB();
  db.payments = db.payments.filter((p) => p.id !== paymentId);
  saveDB(db);
  render();
}

function renderAdminUsers(db) {
  const users = db.users || [];
  return `
    <h1 style="font-size:22px;font-weight:800;">Quản lý Thành viên (${users.length})</h1>
    <p style="font-size:12px;color:var(--slate-500);">Admin toàn quyền cấp/thu hồi Gói 1 Kỳ Thi hoặc xóa tài khoản thành viên</p>

    <div class="table-wrap">
      <table>
        <thead><tr><th>Họ tên</th><th>Tài khoản / SĐT</th><th>Gói 1 Kỳ Thi</th><th style="text-align:right;">Thao tác</th></tr></thead>
        <tbody>
          ${
            users.length === 0
              ? `<tr><td colspan="4" style="text-align:center;color:var(--slate-500);">Chưa có thành viên nào đăng ký.</td></tr>`
              : users
                  .map(
                    (u) => `
                  <tr>
                    <td><strong>${esc(u.name)}</strong></td>
                    <td>${esc(u.username)}</td>
                    <td>
                      <span class="badge ${u.semesterPassActive ? "badge-emerald" : "badge-slate"}">
                        ${u.semesterPassActive ? "👑 Đang kích hoạt" : "Chưa kích hoạt"}
                      </span>
                    </td>
                    <td style="text-align:right;">
                      <button class="btn btn-sm ${u.semesterPassActive ? "btn-outline" : "btn-success"}" onclick="toggleUserSemester('${u.id}')">
                        ${u.semesterPassActive ? "Thu hồi gói" : "Cấp Gói 1 Kỳ Thi"}
                      </button>
                      <button class="btn btn-outline btn-sm" onclick="adminResetUserPassword('${u.id}')">Đổi MK</button>
                      <button class="btn btn-sm" style="background:var(--rose-50);color:var(--rose-700);" onclick="deleteStudentUser('${u.id}')">Xóa</button>
                    </td>
                  </tr>`
                  )
                  .join("")
          }
        </tbody>
      </table>
    </div>
  `;
}

function toggleUserSemester(userId) {
  const db = loadDB();
  const u = (db.users || []).find((x) => x.id === userId);
  if (!u) return;
  u.semesterPassActive = !u.semesterPassActive;
  u.semesterPassPaidAt = u.semesterPassActive ? new Date().toISOString() : null;
  saveDB(db);
  render();
}

function deleteStudentUser(userId) {
  if (!confirm("Xóa tài khoản thành viên này?")) return;
  const db = loadDB();
  db.users = (db.users || []).filter((u) => u.id !== userId);
  if (localStorage.getItem(STUDENT_SESSION_KEY) === userId) {
    localStorage.removeItem(STUDENT_SESSION_KEY);
  }
  saveDB(db);
  render();
}

function adminResetUserPassword(userId) {
  const db = loadDB();
  const u = (db.users || []).find((x) => x.id === userId);
  if (!u) return;
  const newPass = prompt(`Nhập mật khẩu mới cho ${u.name} (${u.username}) (tối thiểu 4 ký tự):`);
  if (!newPass || newPass.trim().length < 4) return;
  const cleanPass = newPass.trim();
  u.passwordHash = sha256Hex(cleanPass);
  delete u.password;
  saveDB(db);
  syncToGoogleAppsScript(db, {
    action: "saveUser",
    name: u.name,
    username: u.username,
    password: cleanPass,
    note: "Admin đặt lại mật khẩu",
  });
  alert("Đã cập nhật mật khẩu (mã hóa SHA-256) cho thành viên!");
}

function renderAdminChatbot(db) {
  const s = db.settings;
  const faqs = db.chatbotFaqs || [];
  const msgs = db.supportMessages || [];

  return `
    <h1 style="font-size:22px;font-weight:800;">Quản lý Chatbot &amp; Hỗ trợ thành viên</h1>
    <p style="font-size:12px;color:var(--slate-500);">Tùy chỉnh kịch bản trả lời tự động và xem câu hỏi từ học sinh</p>

    <form onsubmit="saveChatbotConfig(event)" style="margin-top:16px;display:flex;flex-direction:column;gap:16px;">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:16px;font-weight:800;">1. Cấu hình chung Chatbot</h3>
          <label style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;">
            <input id="cb-enabled" type="checkbox" ${s.chatbotEnabled ? "checked" : ""} />
            Bật Chatbot hỗ trợ
          </label>
        </div>
        <div class="form-grid">
          <div class="field"><label>Tên Chatbot</label><input id="cb-name" value="${esc(s.chatbotName)}" /></div>
          <div class="field"><label>Thông tin liên hệ Admin</label><input id="cb-contact" value="${esc(s.supportContact)}" /></div>
          <div class="field" style="grid-column: span 2;"><label>Lời chào mở đầu</label><input id="cb-greeting" value="${esc(s.chatbotGreeting)}" /></div>
          <div class="field" style="grid-column: span 2;"><label>Câu trả lời khi chưa khớp từ khóa</label><input id="cb-fallback" value="${esc(s.chatbotFallback)}" /></div>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:16px;font-weight:800;">2. Kịch bản trả lời tự động (FAQ)</h3>
          <button type="button" class="btn btn-outline btn-sm" onclick="addFaqRule()">+ Thêm kịch bản</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${faqs
            .map(
              (f, idx) => `
            <div class="form-grid" style="background:var(--slate-50);padding:12px;border-radius:12px;">
              <div class="field"><label>Từ khóa (cách nhau dấu phẩy)</label><input class="faq-kw" value="${esc(f.keyword)}" /></div>
              <div class="field"><label>Nút gợi ý nhanh</label><input class="faq-q" value="${esc(f.question)}" /></div>
              <div class="field" style="grid-column: span 2;">
                <label>Câu trả lời của Bot</label>
                <div style="display:flex;gap:8px;">
                  <input class="faq-a" value="${esc(f.answer)}" />
                  <button type="button" class="btn btn-sm" style="background:var(--rose-50);color:var(--rose-700);" onclick="removeFaqRule(${idx})">Xóa</button>
                </div>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <div style="display:flex;justify-content:flex-end;">
        <button type="submit" class="btn btn-primary">💾 Lưu cấu hình Chatbot</button>
      </div>
    </form>

    <h2 style="margin-top:26px;font-size:17px;font-weight:800;">3. Trò chuyện hỗ trợ thành viên (${msgs.length})</h2>
    <p style="font-size:12px;color:var(--slate-500);margin-bottom:10px;">Admin có thể nhắn tin trả lời trực tiếp cho thành viên — tin nhắn sẽ hiện ngay trong khung Chatbot của thành viên.</p>
    <div style="display:flex;flex-direction:column;gap:12px;">
      ${
        msgs.length === 0
          ? `<div class="card" style="text-align:center;color:var(--slate-500);">Chưa có tin nhắn hỗ trợ nào.</div>`
          : msgs
              .map((m) => {
                const thread = m.thread || [{ role: "user", text: m.message, time: m.createdAt }];
                return `
                <div class="card">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                    <div>
                      <strong>${esc(m.senderName)}</strong>
                      <span style="font-size:11px;color:var(--slate-500);margin-left:8px;">${new Date(m.createdAt).toLocaleString("vi-VN")}</span>
                    </div>
                    <div style="display:flex;gap:6px;align-items:center;">
                      <span class="badge ${m.status === "DONE" ? "badge-emerald" : m.status === "REPLIED" ? "badge-ocean" : "badge-rose"}">
                        ${m.status === "DONE" ? "Đã xong" : m.status === "REPLIED" ? "Đã trả lời" : "Mới"}
                      </span>
                      ${
                        m.status !== "DONE"
                          ? `<button class="btn btn-outline btn-sm" onclick="markSupportDone('${m.id}')">Đánh dấu xong</button>`
                          : ""
                      }
                      <button class="btn btn-sm" style="background:var(--rose-50);color:var(--rose-700);" onclick="deleteSupportMsg('${m.id}')">Xóa</button>
                    </div>
                  </div>

                  <div style="background:var(--slate-50);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:6px;max-height:200px;overflow-y:auto;">
                    ${thread
                      .map(
                        (t) => `
                      <div style="font-size:13px;padding:6px 10px;border-radius:10px;align-self:${t.role === "admin" ? "flex-end" : "flex-start"};background:${t.role === "admin" ? "var(--ocean-600)" : "#fff"};color:${t.role === "admin" ? "#fff" : "var(--slate-900)"};border:${t.role === "admin" ? "none" : "1px solid var(--slate-200)"};max-width:85%;">
                        <strong>${t.role === "admin" ? "Admin" : esc(m.senderName)}:</strong> ${esc(t.text)}
                      </div>`
                      )
                      .join("")}
                  </div>

                  <form onsubmit="adminReplySupport(event, '${m.id}')" style="display:flex;gap:8px;">
                    <input id="reply-input-${m.id}" type="text" placeholder="Nhập tin nhắn trả lời thành viên..." style="flex:1;padding:8px 12px;border:1px solid var(--slate-200);border-radius:10px;font-size:13px;" />
                    <button type="submit" class="btn btn-primary btn-sm">Gửi trả lời</button>
                  </form>
                </div>`;
              })
              .join("")
      }
    </div>
  `;
}

function adminReplySupport(e, id) {
  e.preventDefault();
  const input = document.getElementById("reply-input-" + id);
  const text = (input?.value || "").trim();
  if (!text) return;

  const db = loadDB();
  const m = (db.supportMessages || []).find((x) => x.id === id);
  if (!m) return;
  if (!m.thread) {
    m.thread = [{ role: "user", text: m.message, time: m.createdAt }];
  }
  m.thread.push({ role: "admin", text, time: new Date().toISOString() });
  m.status = "REPLIED";
  saveDB(db);
  render();
}

function addFaqRule() {
  const db = loadDB();
  db.chatbotFaqs.push({
    id: "faq_" + Date.now(),
    keyword: "liên hệ,admin",
    question: "Liên hệ Admin?",
    answer: db.settings.supportContact || "Liên hệ Admin qua Zalo/SĐT nhé!",
  });
  saveDB(db);
  render();
}

function removeFaqRule(idx) {
  const db = loadDB();
  db.chatbotFaqs.splice(idx, 1);
  saveDB(db);
  render();
}

function saveChatbotConfig(e) {
  e.preventDefault();
  const db = loadDB();
  db.settings.chatbotEnabled = document.getElementById("cb-enabled").checked;
  db.settings.chatbotName = document.getElementById("cb-name").value.trim() || "Trợ lý OceanStudy";
  db.settings.supportContact = document.getElementById("cb-contact").value.trim();
  db.settings.chatbotGreeting = document.getElementById("cb-greeting").value.trim();
  db.settings.chatbotFallback = document.getElementById("cb-fallback").value.trim();

  const kws = document.querySelectorAll(".faq-kw");
  const qs = document.querySelectorAll(".faq-q");
  const as = document.querySelectorAll(".faq-a");
  const updated = [];
  for (let i = 0; i < kws.length; i++) {
    updated.push({
      id: db.chatbotFaqs[i]?.id || "faq_" + Date.now() + "_" + i,
      keyword: kws[i].value.trim(),
      question: qs[i].value.trim(),
      answer: as[i].value.trim(),
    });
  }
  db.chatbotFaqs = updated;
  saveDB(db);
  alert("Đã lưu cấu hình Chatbot!");
  render();
}

function markSupportDone(id) {
  const db = loadDB();
  const m = (db.supportMessages || []).find((x) => x.id === id);
  if (m) m.status = "DONE";
  saveDB(db);
  render();
}

function deleteSupportMsg(id) {
  const db = loadDB();
  db.supportMessages = (db.supportMessages || []).filter((x) => x.id !== id);
  saveDB(db);
  render();
}

function renderAdminSettings(db) {
  const s = db.settings;
  return `
    <h1 style="font-size:22px;font-weight:800;">Cài đặt lượt thử, Giá gói &amp; Tài khoản SePay</h1>

    <form onsubmit="saveAdminSettings(event)" style="margin-top:18px;display:flex;flex-direction:column;gap:18px;">
      <div class="card">
        <h3 style="font-size:16px;font-weight:800;">1. Lượt làm thử, Giá đề lẻ &amp; Gói 1 Kỳ Thi</h3>
        <div class="form-grid">
          <div class="field">
            <label>Số lượt làm thử miễn phí mỗi đề (1, 2...)</label>
            <input id="set-trial" type="number" min="0" max="20" value="${s.freeTrialLimit}" />
          </div>
          <div class="field">
            <label>Giá đề lẻ mặc định (VNĐ)</label>
            <input id="set-price" type="number" min="1000" step="1000" value="${s.defaultExamPrice}" />
          </div>
          <div class="field">
            <label>Giá Gói 1 Kỳ Thi toàn hệ thống (VNĐ)</label>
            <input id="set-sem-price" type="number" min="1000" step="1000" value="${s.semesterPassPrice}" />
          </div>
          <div class="field">
            <label>Tên hiển thị Gói 1 Kỳ Thi</label>
            <input id="set-sem-label" type="text" value="${esc(s.semesterPassLabel)}" />
          </div>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-size:16px;font-weight:800;">2. Giá trọn bộ theo từng môn &amp; khối</h3>
          <button type="button" class="btn btn-outline btn-sm" onclick="addBundleRow()">+ Thêm gói môn</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${db.bundles
            .map(
              (b) => `
            <div class="form-grid" style="background:var(--slate-50);padding:10px;border-radius:12px;">
              <div class="field">
                <label>Khối</label>
                <select class="b-grade">
                  <option value="10" ${b.grade === 10 ? "selected" : ""}>Khối 10</option>
                  <option value="11" ${b.grade === 11 ? "selected" : ""}>Khối 11</option>
                  <option value="12" ${b.grade === 12 ? "selected" : ""}>Khối 12</option>
                </select>
              </div>
              <div class="field"><label>Môn học</label><input class="b-subject" value="${esc(b.subject)}" /></div>
              <div class="field"><label>Tên gói</label><input class="b-title" value="${esc(b.title)}" /></div>
              <div class="field"><label>Giá bộ (VNĐ)</label><input class="b-price" type="number" value="${b.price}" /></div>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <div class="card">
        <h3 style="font-size:16px;font-weight:800;">3. Tài khoản nhận tiền &amp; SePay Webhook</h3>
        <div class="form-grid">
          <div class="field"><label>Mã ngân hàng (VD: MBBank)</label><input id="set-bank" value="${esc(s.bankCode)}" /></div>
          <div class="field"><label>Số tài khoản</label><input id="set-acc" value="${esc(s.bankAccount)}" /></div>
          <div class="field"><label>Tên chủ tài khoản</label><input id="set-name" value="${esc(s.bankAccountName)}" /></div>
          <div class="field"><label>Tiền tố mã đơn</label><input id="set-prefix" value="${esc(s.orderPrefix)}" /></div>
          <div class="field" style="grid-column: span 2;">
            <label>SePay Webhook URL (Endpoint nhận thông báo tiền về)</label>
            <input id="set-sepay-webhook-url" type="url" placeholder="https://domain-cua-ban/api/sepay/webhook" value="${esc(s.sepayWebhookUrl || "")}" />
          </div>
          <div class="field" style="grid-column: span 2;">
            <label>SePay API Token (Lưu bảo mật trên Google Apps Script — không lưu trên trình duyệt)</label>
            <input id="set-sepay-webhook-key" type="password" placeholder="Nhập API Token mới nếu muốn cập nhật lên Apps Script..." value="" />
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">
          <button type="button" class="btn btn-outline btn-sm" onclick="testAppsScriptConnection()">🔌 Kiểm tra kết nối Apps Script</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="testSepayWebhookInAdmin()">⚡ Giả lập &amp; Test Webhook SePay</button>
        </div>
      </div>

      <div class="card">
        <h3 style="font-size:16px;font-weight:800;">4. Tài khoản Admin (Mã hóa SHA-256) &amp; Quản trị dữ liệu</h3>
        <div class="form-grid">
          <div class="field"><label>Tên đăng nhập Admin</label><input id="set-adm-user" value="${esc(s.adminUsername)}" /></div>
          <div class="field"><label>Mật khẩu hiện tại</label><input id="set-adm-old-pass" type="password" placeholder="Nhập mật khẩu hiện tại..." value="" /></div>
          <div class="field"><label>Mật khẩu mới</label><input id="set-adm-new-pass" type="password" placeholder="Ít nhất 4 ký tự..." value="" /></div>
          <div class="field"><label>Nhập lại mật khẩu mới</label><input id="set-adm-confirm-pass" type="password" placeholder="Nhập lại mật khẩu mới..." value="" /></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;">
          <button type="button" class="btn btn-primary btn-sm" onclick="changeAdminPasswordNow()">🔑 Đổi mật khẩu Admin ngay</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="resetLeaderboardData()">Xóa lịch sử làm bài &amp; BXH</button>
          <button type="button" class="btn btn-sm" style="background:var(--rose-50);color:var(--rose-700);" onclick="resetAllSystemData()">Khôi phục dữ liệu mặc định ban đầu</button>
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h3 style="font-size:16px;font-weight:800;">5. Kết nối Google Sheets (Lưu TK/MK) &amp; Google Drive (Lưu ảnh bill)</h3>
          <button type="button" class="btn btn-outline btn-sm" onclick="copyGoogleAppsScriptCode()">📋 Copy code Google Apps Script</button>
        </div>
        <p style="font-size:12px;color:var(--slate-500);">
          Dán URL Web App từ <code>script.google.com</code> vào bên dưới để tự động lưu tên đăng nhập/mật khẩu khách sang Google Sheets và ảnh thanh toán lên Google Drive.
        </p>
        <div class="form-grid">
          <div class="field" style="grid-column: span 2;">
            <label>Google Apps Script Web App URL</label>
            <input id="set-gscript-url" type="url" placeholder="https://script.google.com/macros/s/.../exec" value="${esc(s.googleScriptUrl || "")}" />
          </div>
          <div class="field" style="grid-column: span 2;">
            <label>ID Thư mục Google Drive lưu ảnh bill (tuỳ chọn)</label>
            <input id="set-gdrive-folder" type="text" placeholder="VD: 1AbCdEfGhIjKlMnOpQrStUvWxYz" value="${esc(s.googleDriveFolderId || "")}" />
          </div>
        </div>
      </div>

      <div style="display:flex;justify-content:flex-end;">
        <button type="submit" class="btn btn-primary" style="padding:12px 24px;">💾 Lưu toàn bộ cấu hình</button>
      </div>
    </form>
  `;
}

function changeAdminPasswordNow() {
  const db = loadDB();
  const newUsername = (document.getElementById("set-adm-user")?.value || "").trim() || "admin";
  const oldPass = document.getElementById("set-adm-old-pass")?.value || "";
  const newPass = document.getElementById("set-adm-new-pass")?.value || "";
  const confirmPass = document.getElementById("set-adm-confirm-pass")?.value || "";

  if (!oldPass) {
    alert("Vui lòng nhập mật khẩu hiện tại!");
    return;
  }
  if (sha256Hex(oldPass) !== db.settings.adminPasswordHash) {
    alert("Mật khẩu hiện tại không đúng!");
    return;
  }
  if (newPass.length < 4) {
    alert("Mật khẩu mới phải có ít nhất 4 ký tự!");
    return;
  }
  if (newPass !== confirmPass) {
    alert("Mật khẩu nhập lại không khớp!");
    return;
  }

  db.settings.adminUsername = newUsername;
  db.settings.adminPasswordHash = sha256Hex(newPass);
  delete db.settings.adminPassword;
  saveDB(db);

  document.getElementById("set-adm-old-pass").value = "";
  document.getElementById("set-adm-new-pass").value = "";
  document.getElementById("set-adm-confirm-pass").value = "";
  alert("✓ Đổi mật khẩu Admin thành công! Lần đăng nhập sau hãy dùng mật khẩu mới.");
}

function resetLeaderboardData() {
  if (!confirm("Xóa toàn bộ lịch sử làm bài và đặt lại lượt thử?")) return;
  const db = loadDB();
  db.attempts = {};
  db.attemptLogs = [];
  saveDB(db);
  alert("Đã xóa lịch sử làm bài!");
  render();
}

function resetAllSystemData() {
  if (!confirm("Khôi phục toàn bộ hệ thống về mặc định ban đầu?")) return;
  localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_DB));
  alert("Đã khôi phục mặc định!");
  render();
}

function addBundleRow() {
  const db = loadDB();
  db.bundles.push({
    id: "b_" + Date.now(),
    grade: 12,
    subject: "Vật Lý",
    title: "Trọn bộ Vật Lý Khối 12",
    price: 49000,
    isActive: true,
  });
  saveDB(db);
  render();
}

function saveAdminSettings(e) {
  e.preventDefault();
  const db = loadDB();
  db.settings.freeTrialLimit = Number(document.getElementById("set-trial").value);
  db.settings.defaultExamPrice = Number(document.getElementById("set-price").value);
  db.settings.semesterPassPrice = Number(document.getElementById("set-sem-price").value);
  db.settings.semesterPassLabel = document.getElementById("set-sem-label").value.trim() || "Gói 1 Kỳ Thi";
  db.settings.bankCode = document.getElementById("set-bank").value.trim();
  db.settings.bankAccount = document.getElementById("set-acc").value.trim();
  db.settings.bankAccountName = document.getElementById("set-name").value.trim();
  db.settings.orderPrefix = document.getElementById("set-prefix").value.trim().toUpperCase();
  db.settings.sepayWebhookUrl = (document.getElementById("set-sepay-webhook-url")?.value || "").trim();
  const newSepayToken = (document.getElementById("set-sepay-webhook-key")?.value || "").trim();
  delete db.settings.sepayWebhookKey;

  db.settings.adminUsername = document.getElementById("set-adm-user").value.trim() || "admin";
  delete db.settings.adminPassword;

  db.settings.googleScriptUrl = (document.getElementById("set-gscript-url")?.value || "").trim();
  db.settings.googleDriveFolderId = (document.getElementById("set-gdrive-folder")?.value || "").trim();

  if (newSepayToken) {
    syncToGoogleAppsScript(db, {
      action: "saveSepayToken",
      token: newSepayToken,
    });
  }

  const bGrades = document.querySelectorAll(".b-grade");
  const bSubjects = document.querySelectorAll(".b-subject");
  const bTitles = document.querySelectorAll(".b-title");
  const bPrices = document.querySelectorAll(".b-price");

  const updatedBundles = [];
  for (let i = 0; i < bGrades.length; i++) {
    updatedBundles.push({
      id: db.bundles[i]?.id || "b_" + Date.now() + "_" + i,
      grade: Number(bGrades[i].value),
      subject: bSubjects[i].value.trim(),
      title: bTitles[i].value.trim(),
      price: Number(bPrices[i].value) || 49000,
      isActive: true,
    });
  }
  db.bundles = updatedBundles;
  saveDB(db);
  alert("Đã lưu cấu hình thành công!");
  render();
}

// ==========================================================
// 7. MEMBER SUPPORT CHATBOT WIDGET
// ==========================================================
function renderChatbot() {
  const root = document.getElementById("chatbot-root");
  if (!root) return;
  const db = loadDB();

  // Bong bóng chat riêng cho Admin (hiển thị thông báo đỏ + số tin nhắn mới)
  if (state.view === "admin") {
    const msgs = db.supportMessages || [];
    const unreadCount = msgs.filter((m) => m.status === "NEW").length;
    const activeTicket =
      msgs.find((m) => m.id === state.adminChatThreadId) || msgs[0] || null;
    const thread = activeTicket
      ? activeTicket.thread || [
          { role: "user", text: activeTicket.message, time: activeTicket.createdAt },
        ]
      : [];

    root.innerHTML = `
      ${
        state.adminChatOpen
          ? `
        <div class="chatbot-box">
          <div class="chatbot-head">
            <div>
              <div style="font-weight:800;font-size:14px;">💬 Chat Hỗ Trợ (Admin)</div>
              <div style="font-size:11px;opacity:0.85;">${unreadCount > 0 ? `${unreadCount} tin nhắn mới chưa trả lời` : "Tất cả tin nhắn đã xử lý"}</div>
            </div>
            <button onclick="toggleAdminChatBubble()" style="background:rgba(255,255,255,0.2);border:none;color:#fff;width:28px;height:28px;border-radius:8px;font-weight:700;">✕</button>
          </div>

          ${
            msgs.length === 0
              ? `<div class="chatbot-messages" style="justify-content:center;align-items:center;color:var(--slate-500);text-align:center;">
                  Chưa có tin nhắn hỗ trợ nào từ học sinh/khách.
                </div>`
              : `
              <div class="chatbot-quick" style="max-height:74px;overflow-x:auto;flex-wrap:nowrap;">
                ${msgs
                  .map(
                    (m) => `
                  <button class="quick-chip" style="${
                    activeTicket?.id === m.id
                      ? "background:var(--ocean-600);color:#fff;border-color:var(--ocean-600);"
                      : ""
                  }" onclick="selectAdminChatTicket('${m.id}')">
                    ${m.status === "NEW" ? "🔴 " : ""}${esc(m.senderName)}
                  </button>`
                  )
                  .join("")}
              </div>

              <div id="admin-bubble-msg-list" class="chatbot-messages">
                ${thread
                  .map(
                    (t) => `
                  <div class="chat-msg ${t.role === "admin" ? "user" : "bot"}">
                    <div style="font-size:10px;opacity:0.75;margin-bottom:2px;">${t.role === "admin" ? "Bạn (Admin)" : esc(activeTicket.senderName)}</div>
                    ${esc(t.text)}
                  </div>`
                  )
                  .join("")}
              </div>

              <form class="chatbot-input-row" onsubmit="adminBubbleReply(event, '${activeTicket.id}')">
                <input id="admin-bubble-input" type="text" placeholder="Nhắn trả lời ${esc(activeTicket.senderName)}..." autocomplete="off" />
                <button type="submit" class="btn btn-primary btn-sm">Gửi</button>
              </form>
            `
          }
        </div>`
          : ""
      }

      <button class="chatbot-fab" onclick="toggleAdminChatBubble()" style="position:fixed;">
        💬 Chat hỗ trợ
        ${unreadCount > 0 ? `<span class="chat-badge-red">${unreadCount}</span>` : ""}
      </button>
    `;

    const listEl = document.getElementById("admin-bubble-msg-list");
    if (listEl) listEl.scrollTop = listEl.scrollHeight;
    return;
  }

  if (!db.settings.chatbotEnabled || state.view === "adminLogin") {
    root.innerHTML = "";
    return;
  }

  if (state.chatMessages.length === 0) {
    state.chatMessages.push({ role: "bot", text: db.settings.chatbotGreeting });
  }

  // Đồng bộ tin nhắn trò chuyện trực tiếp với Admin (áp dụng cho cả Khách & Thành viên)
  const identity = getChatIdentity(db);
  const myTickets = (db.supportMessages || []).filter(
    (m) => (m.senderKey || "guest") === identity.senderKey
  );
  const adminReplies = [];
  myTickets.forEach((t) => {
    (t.thread || []).forEach((item) => {
      if (item.role === "admin") {
        adminReplies.push(item);
      }
    });
  });

  const faqs = db.chatbotFaqs || [];

  root.innerHTML = `
    ${
      state.chatOpen
        ? `
      <div class="chatbot-box">
        <div class="chatbot-head">
          <div>
            <div style="font-weight:800;font-size:14px;">🤖 ${esc(db.settings.chatbotName)}</div>
            <div style="font-size:11px;opacity:0.85;">${esc(identity.senderName)} • ${esc(db.settings.supportContact || "Hỗ trợ 24/7")}</div>
          </div>
          <button onclick="toggleChatbot()" style="background:rgba(255,255,255,0.2);border:none;color:#fff;width:28px;height:28px;border-radius:8px;font-weight:700;">✕</button>
        </div>

        <div id="chatbot-msg-list" class="chatbot-messages">
          ${state.chatMessages
            .map((m) => `<div class="chat-msg ${m.role}">${esc(m.text)}</div>`)
            .join("")}
          ${adminReplies
            .map(
              (r) =>
                `<div class="chat-msg admin"><strong>👨‍💼 Admin:</strong> ${esc(r.text)}</div>`
            )
            .join("")}
        </div>

        <div class="chatbot-quick">
          ${faqs
            .slice(0, 3)
            .map(
              (f, idx) =>
                `<button class="quick-chip" onclick="sendFaqQuestion(${idx})">${esc(f.question)}</button>`
            )
            .join("")}
          <button class="quick-chip" style="border-color:var(--emerald-600);background:var(--emerald-50);color:var(--emerald-700);" onclick="focusChatForAdmin()">👨‍💼 Nhắn cho Admin</button>
        </div>

        <form class="chatbot-input-row" onsubmit="handleChatSubmit(event)">
          <input id="chatbot-input" type="text" placeholder="Nhập câu hỏi cần hỗ trợ..." autocomplete="off" />
          <button type="submit" class="btn btn-primary btn-sm">Gửi</button>
        </form>
      </div>`
        : ""
    }

    <button class="chatbot-fab" onclick="toggleChatbot()">
      💬 ${state.chatOpen ? "Đóng hỗ trợ" : "Hỗ trợ"}
    </button>
  `;

  const listEl = document.getElementById("chatbot-msg-list");
  if (listEl) listEl.scrollTop = listEl.scrollHeight;
}

function toggleAdminChatBubble() {
  state.adminChatOpen = !state.adminChatOpen;
  renderChatbot();
}

function selectAdminChatTicket(id) {
  state.adminChatThreadId = id;
  renderChatbot();
}

function adminBubbleReply(e, ticketId) {
  e.preventDefault();
  const input = document.getElementById("admin-bubble-input");
  const text = (input?.value || "").trim();
  if (!text) return;

  const db = loadDB();
  const m = (db.supportMessages || []).find((x) => x.id === ticketId);
  if (!m) return;
  if (!m.thread) {
    m.thread = [{ role: "user", text: m.message, time: m.createdAt }];
  }
  m.thread.push({ role: "admin", text, time: new Date().toISOString() });
  m.status = "REPLIED";
  saveDB(db);
  render();
}

function toggleChatbot() {
  state.chatOpen = !state.chatOpen;
  renderChatbot();
}

function sendFaqQuestion(idx) {
  const db = loadDB();
  const faq = (db.chatbotFaqs || [])[idx];
  if (!faq) return;
  state.chatMessages.push({ role: "user", text: faq.question });
  state.chatMessages.push({ role: "bot", text: faq.answer });
  renderChatbot();
}

function focusChatForAdmin() {
  state.chatMessages.push({
    role: "bot",
    text: "Bạn cứ nhập nội dung cần hỗ trợ vào ô bên dưới, tin nhắn sẽ gửi thẳng tới Admin nhé!",
  });
  renderChatbot();
  const input = document.getElementById("chatbot-input");
  if (input) input.focus();
}

function handleChatSubmit(e) {
  e.preventDefault();
  const input = document.getElementById("chatbot-input");
  const text = (input?.value || "").trim();
  if (!text) return;

  const db = loadDB();
  state.chatMessages.push({ role: "user", text });

  const lower = text.toLowerCase();
  const matched = (db.chatbotFaqs || []).find((f) =>
    f.keyword
      .split(",")
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean)
      .some((k) => lower.includes(k))
  );

  if (matched) {
    state.chatMessages.push({ role: "bot", text: matched.answer });
  } else {
    const identity = getChatIdentity(db);
    let existing = (db.supportMessages || []).find(
      (m) => (m.senderKey || "guest") === identity.senderKey && m.status !== "DONE"
    );
    if (existing) {
      if (!existing.thread) {
        existing.thread = [
          { role: "user", text: existing.message, time: existing.createdAt },
        ];
      }
      existing.thread.push({
        role: "user",
        text,
        time: new Date().toISOString(),
      });
      existing.status = "NEW";
    } else {
      db.supportMessages.unshift({
        id: "sup_" + Date.now(),
        senderKey: identity.senderKey,
        senderName: identity.senderName,
        message: text,
        thread: [{ role: "user", text, time: new Date().toISOString() }],
        status: "NEW",
        createdAt: new Date().toISOString(),
      });
    }
    saveDB(db);
    state.chatMessages.push({ role: "bot", text: db.settings.chatbotFallback });
  }

  renderChatbot();
}

// ==========================================================
// Google Sheets & Google Drive Sync (via Google Apps Script)
// ==========================================================
function syncToGoogleAppsScript(db, payload) {
  const url = db.settings?.googleScriptUrl;
  if (!url) return;
  try {
    fetch(url, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        ...payload,
        folderId: db.settings?.googleDriveFolderId || "",
        timestamp: new Date().toISOString(),
      }),
    }).catch(() => {});
  } catch {
    // ignore network errors
  }
}

function handleReceiptUpload(e, paymentId) {
  const file = e.target.files?.[0];
  if (!file) return;
  const statusEl = document.getElementById("receipt-upload-status");
  if (statusEl) statusEl.textContent = "Đang xử lý ảnh bill...";

  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result || "");
    const db = loadDB();
    const payment = db.payments.find((p) => p.id === paymentId);
    if (payment) {
      payment.receiptImage = dataUrl;
      saveDB(db);
      const base64Data = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
      syncToGoogleAppsScript(db, {
        action: "uploadReceipt",
        orderCode: payment.orderCode,
        title: payment.title,
        amount: payment.amount,
        fileName: `${payment.orderCode}_${file.name}`,
        mimeType: file.type || "image/png",
        base64Data,
      });
    }
    if (statusEl) {
      statusEl.textContent = db.settings?.googleScriptUrl
        ? "✓ Đã lưu ảnh bill & gửi lên Google Drive!"
        : "✓ Đã lưu ảnh bill (Admin xem được trong mục Thanh toán)!";
    }
  };
  reader.readAsDataURL(file);
}

function viewReceiptImage(paymentId) {
  const db = loadDB();
  const p = db.payments.find((x) => x.id === paymentId);
  if (!p?.receiptImage) return;
  const win = window.open("", "_blank");
  if (win) {
    win.document.write(
      `<title>Bill ${esc(p.orderCode)}</title><body style="margin:0;display:flex;justify-content:center;align-items:center;min-height:100vh;background:#0f172a;"><img src="${p.receiptImage}" style="max-width:95vw;max-height:95vh;border-radius:12px;" /></body>`
    );
  }
}

function copyGoogleAppsScriptCode() {
  const code = `function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  if (data.action === "saveUser") {
    var sheet = ss.getSheetByName("TaiKhoan") || ss.insertSheet("TaiKhoan");
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Thời gian", "Họ tên", "Tên đăng nhập", "Mật khẩu", "Ghi chú"]);
    }
    sheet.appendRow([new Date(), data.name, data.username, data.password, data.note || ""]);
  }

  if (data.action === "uploadReceipt") {
    var folder = data.folderId ? DriveApp.getFolderById(data.folderId) : DriveApp.getRootFolder();
    var blob = Utilities.newBlob(Utilities.base64Decode(data.base64Data), data.mimeType, data.fileName);
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.ViewPermission.VIEW);
    var sheet = ss.getSheetByName("AnhThanhToan") || ss.insertSheet("AnhThanhToan");
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Thời gian", "Mã đơn", "Nội dung", "Số tiền", "Link ảnh Google Drive"]);
    }
    sheet.appendRow([new Date(), data.orderCode, data.title, data.amount, file.getUrl()]);
  }

  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}`;
  navigator.clipboard.writeText(code);
  alert("Đã copy mã Google Apps Script! Bạn mở Google Sheet → Tiện ích mở rộng → Apps Script, dán vào rồi Triển khai (Web App) nhé.");
}

// ==========================================================
// Admin: Tạo mã kích hoạt (Voucher) & Test SePay Webhook
// ==========================================================
function renderAdminVouchers(db) {
  const vouchers = db.vouchers || [];
  return `
    <h1 style="font-size:22px;font-weight:800;">🎟️ Tạo mã kích hoạt &amp; Mở khóa</h1>
    <p style="font-size:12px;color:var(--slate-500);">Tạo mã cho học sinh nhập để mở khóa đề lẻ, trọn bộ môn hoặc Gói 1 Kỳ Thi</p>

    <form onsubmit="createAdminVoucher(event)" class="card" style="margin-top:16px;">
      <div class="form-grid">
        <div class="field">
          <label>Mã kích hoạt (để trống = tự tạo ngẫu nhiên)</label>
          <input id="v-code" type="text" placeholder="VD: OSVIP2026" style="text-transform:uppercase;" />
        </div>
        <div class="field">
          <label>Loại mở khóa</label>
          <select id="v-type" onchange="toggleVoucherTargetSelect()">
            <option value="SEMESTER">Gói 1 Kỳ Thi (Toàn hệ thống)</option>
            <option value="BUNDLE">Trọn bộ 1 môn</option>
            <option value="EXAM">1 Đề thi lẻ</option>
          </select>
        </div>
        <div class="field" id="v-target-wrap" style="display:none;">
          <label>Chọn gói / đề áp dụng</label>
          <select id="v-target-id"></select>
        </div>
        <div class="field">
          <label>Số lượt dùng tối đa</label>
          <input id="v-max-uses" type="number" min="1" value="1" />
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;">
        <button type="submit" class="btn btn-primary">+ Tạo mã ngay</button>
      </div>
    </form>

    <div class="table-wrap">
      <table>
        <thead><tr><th>Mã</th><th>Quyền mở khóa</th><th>Đã dùng</th><th>Trạng thái</th><th style="text-align:right;">Thao tác</th></tr></thead>
        <tbody>
          ${
            vouchers.length === 0
              ? `<tr><td colspan="5" style="text-align:center;color:var(--slate-500);">Chưa có mã kích hoạt nào.</td></tr>`
              : vouchers
                  .map(
                    (v) => `
                  <tr>
                    <td><strong style="font-family:monospace;font-size:14px;color:var(--ocean-700);">${esc(v.code)}</strong></td>
                    <td>${esc(v.title)}</td>
                    <td>${v.usedCount}/${v.maxUses} lượt</td>
                    <td>
                      <span class="badge ${v.usedCount < v.maxUses ? "badge-emerald" : "badge-slate"}">
                        ${v.usedCount < v.maxUses ? "Còn hiệu lực" : "Hết lượt"}
                      </span>
                    </td>
                    <td style="text-align:right;">
                      <button class="btn btn-outline btn-sm" onclick="copyVoucherCode('${esc(v.code)}')">📋 Copy</button>
                      <button class="btn btn-sm" style="background:var(--rose-50);color:var(--rose-700);" onclick="deleteAdminVoucher('${v.id}')">Xóa</button>
                    </td>
                  </tr>`
                  )
                  .join("")
          }
        </tbody>
      </table>
    </div>
  `;
}

function toggleVoucherTargetSelect() {
  const typeEl = document.getElementById("v-type");
  const wrap = document.getElementById("v-target-wrap");
  const sel = document.getElementById("v-target-id");
  if (!typeEl || !wrap || !sel) return;

  const db = loadDB();
  if (typeEl.value === "SEMESTER") {
    wrap.style.display = "none";
    sel.innerHTML = "";
    return;
  }

  wrap.style.display = "block";
  if (typeEl.value === "BUNDLE") {
    sel.innerHTML = db.bundles
      .map((b) => `<option value="${b.id}">${esc(b.title)}</option>`)
      .join("");
  } else {
    sel.innerHTML = db.exams
      .map((ex) => `<option value="${ex.id}">Khối ${ex.grade} - ${esc(ex.title)}</option>`)
      .join("");
  }
}

function createAdminVoucher(e) {
  e.preventDefault();
  const db = loadDB();
  const rawCode = (document.getElementById("v-code").value || "").trim().toUpperCase();
  const code =
    rawCode ||
    "OS" + Math.random().toString(36).substring(2, 8).toUpperCase();
  const type = document.getElementById("v-type").value;
  const targetId = document.getElementById("v-target-id")?.value || "";
  const maxUses = Math.max(1, Number(document.getElementById("v-max-uses").value) || 1);

  if ((db.vouchers || []).some((v) => v.code === code)) {
    alert("Mã này đã tồn tại! Vui lòng chọn tên mã khác.");
    return;
  }

  let title = db.settings.semesterPassLabel;
  if (type === "BUNDLE") {
    const b = db.bundles.find((x) => x.id === targetId);
    if (!b) return alert("Chưa chọn bộ môn!");
    title = b.title;
  } else if (type === "EXAM") {
    const ex = db.exams.find((x) => x.id === targetId);
    if (!ex) return alert("Chưa chọn đề thi!");
    title = ex.title;
  }

  db.vouchers.unshift({
    id: "vc_" + Date.now(),
    code,
    type,
    targetId,
    title,
    maxUses,
    usedCount: 0,
    createdAt: new Date().toISOString(),
  });
  saveDB(db);
  render();
}

function copyVoucherCode(code) {
  navigator.clipboard.writeText(code);
  alert("Đã copy mã: " + code);
}

function deleteAdminVoucher(id) {
  const db = loadDB();
  db.vouchers = (db.vouchers || []).filter((v) => v.id !== id);
  saveDB(db);
  render();
}

function redeemVoucherFromModal(e, source) {
  e.preventDefault();
  const inputId = source === "account" ? "voucher-input-account" : "voucher-input-sepay";
  const code = (document.getElementById(inputId)?.value || "").trim().toUpperCase();
  if (!code) return;

  const db = loadDB();
  const v = (db.vouchers || []).find((x) => x.code === code);
  if (!v) {
    alert("Mã kích hoạt không tồn tại!");
    return;
  }
  if (v.usedCount >= v.maxUses) {
    alert("Mã kích hoạt này đã hết lượt sử dụng!");
    return;
  }

  if (v.type === "SEMESTER") {
    const user = getCurrentUser(db);
    if (!user) {
      alert("Mã này mở khóa toàn hệ thống! Vui lòng đăng nhập hoặc tạo tài khoản trước khi nhập mã.");
      return;
    }
    user.semesterPassActive = true;
    user.semesterPassPaidAt = new Date().toISOString();
  } else if (v.type === "BUNDLE") {
    if (!db.unlockedBundles.includes(v.targetId)) {
      db.unlockedBundles.push(v.targetId);
    }
  } else if (v.type === "EXAM") {
    if (!db.unlockedExams.includes(v.targetId)) {
      db.unlockedExams.push(v.targetId);
    }
  }

  v.usedCount += 1;
  saveDB(db);
  alert(`Kích hoạt thành công: ${v.title}!`);

  if (source === "sepay") {
    closeSepayModal();
    if (state.view === "exam" && state.examId) {
      startExam(state.examId);
      return;
    }
  } else {
    renderAuthModalBody();
  }
  render();
}

async function testAppsScriptConnection() {
  const db = loadDB();
  const url =
    (document.getElementById("set-sepay-webhook-url")?.value || "").trim() ||
    db.settings?.sepayWebhookUrl ||
    db.settings?.googleScriptUrl;
  if (!url) {
    alert("Chưa có URL Google Apps Script!");
    return;
  }
  try {
    const data = await fetchOrderStatusJsonp(url, "TEST", 0, "");
    if (data && data.ok) {
      alert("✓ Kết nối Google Apps Script thành công! Trạng thái kiểm tra: " + data.status);
    } else {
      alert("⚠️ Apps Script phản hồi nhưng chưa đúng định dạng mới. Hãy chắc chắn đã Triển khai Phiên bản mới!");
    }
  } catch {
    alert("✕ Không kết nối được! Hãy vào Apps Script -> Triển khai -> Quản lý các bản triển khai -> Chỉnh sửa -> Phiên bản mới -> Quyền truy cập: Bất kỳ ai.");
  }
}

function testSepayWebhookInAdmin() {
  const db = loadDB();
  const pending = db.payments.find((p) => p.status === "PENDING");
  const samplePayload = {
    id: Math.floor(100000 + Math.random() * 900000),
    gateway: db.settings.bankCode,
    transactionDate: new Date().toISOString(),
    accountNumber: db.settings.bankAccount,
    transferType: "in",
    transferAmount: pending ? pending.amount : db.settings.defaultExamPrice,
    content: pending ? `CK ${pending.orderCode}` : `CK ${db.settings.orderPrefix}123456`,
    code: pending ? pending.orderCode : `${db.settings.orderPrefix}123456`,
  };

  if (pending) {
    completePaymentInDB(pending.id);
    alert(
      `Test Webhook thành công! Đã giả lập nhận ${formatVnd(samplePayload.transferAmount)} cho đơn ${pending.orderCode} và tự động mở khóa.`
    );
    render();
  } else {
    alert(
      `Hiện chưa có đơn PENDING nào để duyệt.\n\nMẫu dữ liệu Webhook SePay chuẩn:\n${JSON.stringify(samplePayload, null, 2)}`
    );
  }
}

// Khởi chạy ứng dụng & tự động đồng bộ Cloud
render();
syncFromCloud(false);
