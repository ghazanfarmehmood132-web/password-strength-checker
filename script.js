const passwordInput = document.querySelector("#password-input");
const toggleButton = document.querySelector("#toggle-password");
const strengthLabel = document.querySelector("#strength-label");
const strengthTrack = document.querySelector("#strength-track");
const strengthFill = document.querySelector("#strength-fill");
const suggestions = document.querySelector("#suggestions");
const requirementItems = [...document.querySelectorAll("[data-requirement]")];
const levels = ["weak", "medium", "strong", "very-strong"];
const commonPasswords = new Set([
  "123456",
  "123456789",
  "12345678",
  "1234567890",
  "password",
  "password1",
  "password123",
  "qwerty",
  "qwerty123",
  "abc123",
  "111111",
  "123123",
  "letmein",
  "welcome",
  "admin",
  "iloveyou",
]);
const keyboardPatterns = [
  "qwertyuiop",
  "asdfghjkl",
  "zxcvbnm",
];

function getRequirements(password) {
  return {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

function isCommonPassword(password) {
  const normalized = password.toLowerCase().replace(/[^a-z0-9]/g, "");
  return commonPasswords.has(normalized)
    || /^(password|qwerty|letmein|welcome|admin|iloveyou)\d*$/.test(normalized);
}

function hasPredictableSequence(password) {
  const normalized = password.toLowerCase();
  for (let index = 0; index <= normalized.length - 3; index += 1) {
    const first = normalized.charCodeAt(index);
    const second = normalized.charCodeAt(index + 1);
    const third = normalized.charCodeAt(index + 2);
    const isAlphanumeric = /^[a-z0-9]{3}$/.test(normalized.slice(index, index + 3));
    if (isAlphanumeric && second - first === third - second && Math.abs(second - first) === 1) {
      return true;
    }
  }

  return keyboardPatterns.some((sequence) => {
    for (let index = 0; index <= sequence.length - 4; index += 1) {
      const fragment = sequence.slice(index, index + 4);
      if (normalized.includes(fragment) || normalized.includes(fragment.split("").reverse().join(""))) {
        return true;
      }
    }
    return false;
  });
}

function assessStrength(password, requirements) {
  const metCount = Object.values(requirements).filter(Boolean).length;
  let levelIndex = metCount <= 1 ? 0 : metCount <= 3 ? 1 : metCount === 4 ? 2 : 3;

  if (password.length < 8) {
    levelIndex = Math.min(levelIndex, password.length < 6 ? 0 : 1);
  }
  if (isCommonPassword(password)) {
    return 0;
  }

  const hasSequence = hasPredictableSequence(password);
  if (hasSequence) levelIndex -= 1;

  return Math.max(0, levelIndex);
}

function getSuggestions(password, requirements) {
  const advice = [];
  if (!requirements.length) advice.push("Increase the length to at least 8 characters.");
  if (!requirements.uppercase) advice.push("Add an uppercase letter.");
  if (!requirements.lowercase) advice.push("Include a lowercase letter.");
  if (!requirements.number) advice.push("Include a number.");
  if (!requirements.special) advice.push("Add a special character.");
  if (isCommonPassword(password)) advice.push("Avoid common or easily guessed passwords.");
  if (hasPredictableSequence(password)) advice.push("Avoid predictable sequences such as abc or 123.");
  if (password.length > 0 && password.length < 12) advice.push("Consider using 12 or more characters.");
  if (advice.length === 0) advice.push("Good work. Keep this password unique to one account.");
  return advice;
}

function updateRequirements(requirements) {
  requirementItems.forEach((item) => {
    const isMet = requirements[item.dataset.requirement];
    item.classList.toggle("is-met", isMet);
    item.setAttribute("aria-label", `${item.textContent.trim()}: ${isMet ? "met" : "not met"}`);
  });
}

function updateSuggestions(password, requirements) {
  suggestions.replaceChildren();

  const heading = document.createElement("h3");
  heading.textContent = "Suggestions";
  suggestions.append(heading);

  if (!password) {
    const prompt = document.createElement("p");
    prompt.textContent = "Start typing to get personalized suggestions.";
    suggestions.append(prompt);
    return;
  }

  const list = document.createElement("ul");
  getSuggestions(password, requirements).forEach((advice) => {
    const item = document.createElement("li");
    item.textContent = advice;
    list.append(item);
  });
  suggestions.append(list);
}

function updateStrength() {
  const password = passwordInput.value;
  const isEmpty = password.length === 0;
  const requirements = getRequirements(password);
  updateRequirements(requirements);
  updateSuggestions(password, requirements);

  if (isEmpty) {
    strengthLabel.textContent = "Not checked";
    strengthLabel.dataset.level = "empty";
    strengthFill.dataset.level = "empty";
    strengthFill.style.width = "0%";
    strengthTrack.setAttribute("aria-valuenow", "0");
    strengthTrack.setAttribute("aria-valuetext", "Not checked");
    return;
  }

  const levelIndex = assessStrength(password, requirements);
  const level = levels[levelIndex];
  const label = level === "very-strong"
    ? "Very Strong"
    : `${level.charAt(0).toUpperCase()}${level.slice(1)}`;
  const progress = (levelIndex + 1) * 25;

  strengthLabel.textContent = label;
  strengthLabel.dataset.level = level;
  strengthFill.dataset.level = level;
  strengthFill.style.width = `${progress}%`;
  strengthTrack.setAttribute("aria-valuenow", String(progress));
  strengthTrack.setAttribute("aria-valuetext", label);
}


passwordInput.addEventListener("input", updateStrength);

toggleButton.addEventListener("click", () => {
  const shouldShow = passwordInput.type === "password";
  passwordInput.type = shouldShow ? "text" : "password";
  toggleButton.textContent = shouldShow ? "Hide" : "Show";
  toggleButton.setAttribute("aria-label", `${shouldShow ? "Hide" : "Show"} password`);
  toggleButton.setAttribute("aria-pressed", String(shouldShow));
});

updateStrength();
