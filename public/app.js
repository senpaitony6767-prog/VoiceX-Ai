const scriptBox = document.getElementById("script");
const voiceSelect = document.getElementById("voice");
const statusText = document.getElementById("status");
const generateBtn = document.getElementById("generate");
const playerWrap = document.getElementById("playerWrap");
const player = document.getElementById("player");
const download = document.getElementById("download");

scriptBox.addEventListener("input", () => {
  document.getElementById("charCount").textContent = `${scriptBox.value.length.toLocaleString()} / 900,000`;
});

for (const id of ["stability", "similarity", "style"]) {
  const slider = document.getElementById(id);
  const output = document.getElementById(id + "Val");
  slider.addEventListener("input", () => output.textContent = Math.round(Number(slider.value) * 100) + "%");
}

async function loadVoices() {
  try {
    const response = await fetch("/api/voices");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load voices.");
    voiceSelect.innerHTML = "";
    if (!data.voices.length) throw new Error("No voices were returned by your ElevenLabs account.");
    data.voices.forEach(voice => {
      const option = document.createElement("option");
      option.value = voice.voice_id;
      option.textContent = voice.name + (voice.category ? ` — ${voice.category}` : "");
      voiceSelect.appendChild(option);
    });
    statusText.textContent = "Voices loaded. Ready to generate.";
  } catch (error) {
    voiceSelect.innerHTML = '<option value="">Voice list unavailable</option>';
    statusText.textContent = error.message;
  }
}

generateBtn.addEventListener("click", async () => {
  const text = scriptBox.value.trim();
  if (!text) { statusText.textContent = "Please enter your script first."; return; }
  if (!voiceSelect.value) { statusText.textContent = "Choose a voice after the voice list loads."; return; }

  generateBtn.disabled = true;
  generateBtn.querySelector("span").textContent = "Generating…";
  statusText.textContent = text.length > 4500 ? "Long script detected. Generating audio in smaller chunks; this may take a while and use many credits." : "Creating your audio. Please wait.";
  playerWrap.classList.add("hidden");

  try {
    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        voiceId: voiceSelect.value,
        modelId: document.getElementById("model").value,
        stability: Number(document.getElementById("stability").value),
        similarity: Number(document.getElementById("similarity").value),
        style: Number(document.getElementById("style").value),
        stylePreset: document.getElementById("stylePreset").value,
        customStyle: document.getElementById("customStyle").value.trim()
      })
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Audio generation failed.");
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    player.src = url;
    download.href = url;
    playerWrap.classList.remove("hidden");
    statusText.textContent = "Your voice is ready!";
  } catch (error) {
    statusText.textContent = error.message;
  } finally {
    generateBtn.disabled = false;
    generateBtn.querySelector("span").textContent = "Generate voice";
  }
});

loadVoices();