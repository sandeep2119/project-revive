"use strict";

// Keep transitions and messages local so a future messaging adapter can invoke
// the same actions without an AI or network request in the emergency path.
const panels = ["ready", "assessment", "check", "cpr", "response"];
const $ = (id) => document.getElementById(id);
const audio = new Audio("metronome-120bpm.wav");
audio.loop = true;
let currentPanel = "ready";
let coachingTimer = null;
let coachingStarted = 0;
let responseKind = "";
let aedUtterance = null;

const notes = [
  "For an adult, push at least 2 inches (5 cm) deep, but not more than 2.4 inches (6 cm).",
  "Push hard and fast. Let the chest come all the way back up after each push.",
  "Getting tired? If someone else is there, switch every 2 minutes with as little interruption as possible."
];

$("preview-size").addEventListener("change", (event) => {
  $("preview-frame").dataset.size = event.target.value;
});

function showPanel(name) {
  if ((name !== "response" || responseKind !== "aed") && aedUtterance) {
    aedUtterance = null;
    window.speechSynthesis.cancel();
    $("aed-voice").disabled = false;
  }
  currentPanel = name;
  for (const panel of panels) $(panel + "-panel").hidden = panel !== name;
  $("step-label").innerHTML = name === "ready" ? "START HERE <b>01</b>" : name === "cpr" ? "KEEP GOING <b>02</b>" : "GUIDANCE <b>01</b>";
  document.body.classList.toggle("is-cpr", Boolean(coachingTimer));
}

function stopAudio() {
  audio.pause();
  audio.currentTime = 0;
  $("audio-enable").hidden = true;
  $("audio-status").textContent = "120 BPM rhythm";
}

async function startAudio() {
  try {
    await audio.play();
    $("audio-enable").hidden = true;
    $("audio-status").textContent = "120 BPM · sound on";
  } catch (error) {
    $("audio-enable").hidden = false;
    $("audio-status").textContent = "Sound unavailable. Tap Start sound to retry. Push at 100–120 per minute.";
  }
}

function endCoaching() {
  clearInterval(coachingTimer);
  coachingTimer = null;
  stopAudio();
}

function launch() {
  endCoaching();
  $("input-feedback").textContent = "";
  showPanel("assessment");
  $("assessment-panel").scrollIntoView({ block: "center" });
}

function startCPR() {
  if (!coachingTimer) {
    coachingStarted = Date.now();
    $("coach-note").textContent = notes[0];
    coachingTimer = setInterval(() => {
      const interval = Math.floor((Date.now() - coachingStarted) / 30000);
      $("coach-note").textContent = notes[interval % 2 === 1 ? 1 : 2];
    }, 30000);
  }
  showPanel("cpr");
  if (audio.paused) startAudio();
}

function respond(kind) {
  responseKind = kind;
  $("aed-guide").hidden = kind !== "aed";
  if (kind === "aed") {
    $("response-label").textContent = "AED GUIDANCE";
    $("response-title").textContent = "Send someone for an AED.";
    $("response-text").textContent = "Keep doing CPR. Ask someone else to bring an AED. Turn it on and follow the AED's voice prompts.";
    $("response-extra").textContent = "Place pads on the bare chest as shown on the pads. The AED's instructions override the beat. Pause CPR and do not touch the person when the AED analyzes or delivers a shock. If prompted, ensure everyone is clear and press the shock button. Resume CPR when the AED directs.";
    $("aed-voice-status").textContent = "";
    $("response-return").textContent = "Back to CPR →";
    $("response-end").hidden = true;
  } else if (kind === "help") {
    $("response-label").textContent = "HELP HAS ARRIVED";
    $("response-title").textContent = "You're not alone now.";
    $("response-text").textContent = "Continue CPR until trained responders take over or the dispatcher tells you to stop.";
    $("response-extra").textContent = "Tell responders what happened and follow their instructions.";
    $("response-return").textContent = "Back to CPR →";
    $("response-end").hidden = false;
  } else if (kind === "woke") {
    $("response-label").textContent = "CHECK BREATHING";
    $("response-title").textContent = "Check their breathing.";
    $("response-text").textContent = "Are they awake and breathing normally? Gasping is not normal breathing.";
    $("response-extra").textContent = "If they are unresponsive and not breathing normally, or you are unsure, continue CPR. Follow the dispatcher's instructions.";
    $("response-return").textContent = "Continue CPR →";
    $("response-end").textContent = "They are breathing normally →";
    $("response-end").hidden = false;
  } else {
    endCoaching();
    $("response-label").textContent = "MONITOR & STAY CLOSE";
    $("response-title").textContent = "Check their breathing.";
    $("response-text").textContent = "If they are breathing normally, stop compressions. Stay with them, keep watching their breathing, and follow the dispatcher's instructions.";
    $("response-extra").textContent = "If they become unresponsive and are not breathing normally, or you are unsure, start CPR again. Gasping is not normal breathing.";
    $("response-return").textContent = "Start CPR again →";
    $("response-end").textContent = "End guidance →";
    $("response-end").hidden = false;
  }
  if (kind === "help") $("response-end").textContent = "End guidance →";
  showPanel("response");
  if (kind === "aed") $("response-title").scrollIntoView({ block: "start" });
}

$("aed-voice").addEventListener("click", () => {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    $("aed-voice-status").textContent = "Voice unavailable on this device. Read the steps and follow the AED.";
    return;
  }
  if (aedUtterance) return;
  const utterance = new SpeechSynthesisUtterance("Ask someone to bring an AED. Keep doing CPR until the AED tells you to stop. Turn on the AED and follow its voice prompts. Place the pads on the bare chest as shown on the pads. Pause CPR and do not touch the person during analysis or a shock. If prompted, ensure everyone is clear and press the shock button. Resume CPR when the AED directs.");
  aedUtterance = utterance;
  $("aed-voice").disabled = true;
  $("aed-voice-status").textContent = "Playing practice guide. Follow the AED and dispatcher.";
  utterance.onend = () => {
    if (aedUtterance !== utterance) return;
    aedUtterance = null;
    $("aed-voice").disabled = false;
    $("aed-voice-status").textContent = "Practice guide finished. Follow the AED and dispatcher.";
  };
  utterance.onerror = () => {
    if (aedUtterance !== utterance) return;
    aedUtterance = null;
    $("aed-voice").disabled = false;
    $("aed-voice-status").textContent = "Voice unavailable. Read the steps and follow the AED.";
  };
  window.speechSynthesis.speak(utterance);
});

$("launch-button").addEventListener("click", launch);
$("quick-launch").addEventListener("click", () => {
  if (coachingTimer) {
    showPanel("cpr");
    $("cpr-panel").scrollIntoView({ block: "center" });
  } else {
    launch();
  }
});
$("quick-check").addEventListener("click", () => showPanel("check"));
$("start-cpr").addEventListener("click", startCPR);
$("check-start").addEventListener("click", startCPR);
$("breathing-normal").addEventListener("click", () => respond("awake"));
$("help-arrived").addEventListener("click", () => respond("help"));
$("woke-up").addEventListener("click", () => respond("woke"));
$("aed-info").addEventListener("click", () => respond("aed"));
$("response-return").addEventListener("click", startCPR);
$("response-end").addEventListener("click", () => {
  if (responseKind === "woke") {
    respond("awake");
    return;
  }
  endCoaching();
  showPanel("ready");
});
$("audio-enable").addEventListener("click", startAudio);
$("trigger-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("trigger-input");
  if (/^(HELP|CPR)$/i.test(input.value.trim())) {
    input.value = "";
    if (coachingTimer) {
      $("input-feedback").textContent = "CPR guidance is already active. Follow the dispatcher.";
    } else {
      launch();
    }
  } else {
    $("input-feedback").textContent = "Type HELP or CPR, or use the emergency button above.";
  }
});
