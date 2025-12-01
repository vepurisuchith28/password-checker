import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://snltcjivvkfbznmpizjs.supabase.co'
const supabaseKey = process.env.SUPABASE_KEY
const supabase = createClient(supabaseUrl, supabaseKey)
const emailInput = document.getElementById("gmail");
const passwordInput = document.getElementById("password");
const gmailWarning = document.getElementById("gmail-warning");
const feedback = document.getElementById("feedback");
const strengthBar = document.querySelector(".bar-fill");

async function validateAndSubmit() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@(gmail\.com|sasi\.ac\.in)$/;

  // ✅ Gmail Validation
  if (!emailRegex.test(email)) {
    gmailWarning.textContent = "❌ The Gmail is not valid. Please enter a valid Gmail address.";
    feedback.textContent = "Password Strength:";
    strengthBar.style.width = "0%";
    return;
  } else {
    gmailWarning.textContent = "";
  }

  // ✅ Password Strength Evaluation
  const username = email.split("@")[0].toLowerCase();
  let score = 0;

  if (password.length >= 8) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[\W_]/.test(password)) score++;

  if (password.toLowerCase().includes(username)) score--;

  let strength = "Very Weak", color = "red", width = "20%";
  if (score >= 5) {
    strength = "Strong"; color = "green"; width = "100%";
  } else if (score >= 3) {
    strength = "Medium"; color = "orange"; width = "70%";
  } else if (score >= 2) {
    strength = "Weak"; color = "orangered"; width = "50%";
  }

  feedback.textContent = "Password Strength: " + strength;
  strengthBar.style.width = width;
  strengthBar.style.backgroundColor = color;

  // 💾 Save to Supabase Database
  try {
    const { data, error } = await supabase
      .from('password_checks')
      .insert([
        { 
          email: email, 
          password_strength: strength,
          score: score
        }
      ]);

    if (error) {
      console.error('Supabase Error:', error);
      showMessage("⚠️ Could not save to database", "orange");
    } else {
      console.log('Data saved successfully:', data);
      showMessage("✅ Saved successfully!", "green");
    }
  } catch (err) {
    console.error('Error:', err);
    showMessage("❌ Connection error", "red");
  }
}

// Helper function to show success/error messages
function showMessage(text, color) {
  // Create message element if it doesn't exist
  let messageEl = document.getElementById("success-message");
  if (!messageEl) {
    messageEl = document.createElement("div");
    messageEl.id = "success-message";
    messageEl.style.marginTop = "10px";
    messageEl.style.fontWeight = "bold";
    messageEl.style.textAlign = "center";
    document.querySelector(".container").appendChild(messageEl);
  }
  
  messageEl.textContent = text;
  messageEl.style.color = color;
  
  // Auto-hide after 3 seconds
  setTimeout(() => {
    messageEl.textContent = "";
  }, 3000);
}

// Live password strength feedback (without saving to DB)
passwordInput.addEventListener("input", () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@(gmail\.com|sasi\.ac\.in)$/;

  if (!emailRegex.test(email) || !password) {
    return;
  }

  // Show strength without saving to database
  const username = email.split("@")[0].toLowerCase();
  let score = 0;

  if (password.length >= 8) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[\W_]/.test(password)) score++;

  if (password.toLowerCase().includes(username)) score--;

  let strength = "Very Weak", color = "red", width = "20%";
  if (score >= 5) {
    strength = "Strong"; color = "green"; width = "100%";
  } else if (score >= 3) {
    strength = "Medium"; color = "orange"; width = "70%";
  } else if (score >= 2) {
    strength = "Weak"; color = "orangered"; width = "50%";
  }

  feedback.textContent = "Password Strength: " + strength;
  strengthBar.style.width = width;
  strengthBar.style.backgroundColor = color;
});