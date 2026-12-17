// Page ke hisay pakro
const passwordInput = document.querySelector("#password");
const showBtn = document.querySelector("#showBtn");
const levelText = document.querySelector("#levelText");
const fill = document.querySelector("#fill");
const tips = document.querySelector("#tips");
const reqItems = document.querySelectorAll("[data-req]");

// 4 levels
const levels = ["weak", "medium", "strong", "very-strong"];
const levelNames = ["Weak", "Medium", "Strong", "Very Strong"];

// Aam (common) kamzor passwords
const commonPasswords = [
  "123456", "123456789", "12345678", "1234567890",
  "password", "password1", "password123",
  "qwerty", "qwerty123", "abc123",
  "111111", "123123", "letmein", "welcome", "admin", "iloveyou",
];

// Keyboard ki seedhi lines
const keyboardLines = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

// 5 requirements check karo
function checkReq(password) {
  return {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

// Kya password aam (common) hai?
function isCommon(password) {
  const clean = password.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (commonPasswords.includes(clean)) return true;
  return /^(password|qwerty|letmein|welcome|admin|iloveyou)[0-9]*$/.test(clean);
}

// Kya abc, 123 ya qwert jaisi seedhi line hai?
function hasSequence(password) {
  const text = password.toLowerCase();

  // abc / 123 / cba jaisi line
  for (let i = 0; i < text.length - 2; i++) {
    const a = text.charCodeAt(i);
    const b = text.charCodeAt(i + 1);
    const c = text.charCodeAt(i + 2);
    const isLetterOrNumber = /^[a-z0-9]{3}$/.test(text.slice(i, i + 3));
    if (isLetterOrNumber && b - a === c - b && Math.abs(b - a) === 1) {
      return true;
    }
  }

  // qwert / asdf jaisi keyboard line
  for (const line of keyboardLines) {
    for (let i = 0; i < line.length - 3; i++) {
      const part = line.slice(i, i + 4);
      const reversePart = part.split("").reverse().join("");
      if (text.includes(part) || text.includes(reversePart)) {
        return true;
      }
    }
  }

  return false;
}

// Strength ka level number nikalo (0 = Weak, 3 = Very Strong)
function getLevel(password, req) {
  // Kitni requirements poori hain?
  let done = 0;
  for (const key in req) {
    if (req[key]) done++;
  }

  let level = 0;
  if (done >= 2 && done <= 3) level = 1;
  if (done === 4) level = 2;
  if (done === 5) level = 3;

  // Chhota password zyada strong nahi ho sakta
  if (password.length < 6) level = Math.min(level, 0);
  else if (password.length < 8) level = Math.min(level, 1);

  // Aam password hamesha Weak
  if (isCommon(password)) return 0;

  // Seedhi line ho to ek level kam
  if (hasSequence(password)) level--;

  return Math.max(0, level);
}

// Mashware (suggestions) banao
function getTips(password, req) {
  const list = [];
  if (!req.length) list.push("Increase the length to at least 8 characters.");
  if (!req.uppercase) list.push("Add an uppercase letter.");
  if (!req.lowercase) list.push("Include a lowercase letter.");
  if (!req.number) list.push("Include a number.");
  if (!req.special) list.push("Add a special character.");
  if (isCommon(password)) list.push("Avoid common or easily guessed passwords.");
  if (hasSequence(password)) list.push("Avoid predictable sequences such as abc or 123.");
  if (password.length > 0 && password.length < 12) list.push("Consider using 12 or more characters.");
  if (list.length === 0) list.push("Good work. Keep this password unique to one account.");
  return list;
}

// Checklist ko green / normal karo
function showReq(req) {
  reqItems.forEach(function (item) {
    const name = item.dataset.req;
    item.classList.toggle("done", req[name]);
  });
}

// Mashware screen par dikhao
function showTips(password, req) {
  if (!password) {
    tips.innerHTML = "<h3>Suggestions</h3><p>Start typing to get personalized suggestions.</p>";
    return;
  }

  let html = "<h3>Suggestions</h3><ul>";
  for (const tip of getTips(password, req)) {
    html += "<li>" + tip + "</li>";
  }
  html += "</ul>";
  tips.innerHTML = html;
}

// Har letter likhne par ye chalta hai
function update() {
  const password = passwordInput.value;
  const req = checkReq(password);

  showReq(req);
  showTips(password, req);

  // Password khaali hai
  if (password.length === 0) {
    levelText.textContent = "Not checked";
    levelText.dataset.level = "empty";
    fill.dataset.level = "empty";
    fill.style.width = "0%";
    return;
  }

  const level = getLevel(password, req);
  levelText.textContent = levelNames[level];
  levelText.dataset.level = levels[level];
  fill.dataset.level = levels[level];
  fill.style.width = (level + 1) * 25 + "%";
}

passwordInput.addEventListener("input", update);

// Show / Hide button
showBtn.addEventListener("click", function () {
  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    showBtn.textContent = "Hide";
  } else {
    passwordInput.type = "password";
    showBtn.textContent = "Show";
  }
});

// Page khulte hi ek dafa chalao
update();
