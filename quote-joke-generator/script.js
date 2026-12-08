let mode = "quote";            // "quote" or "joke"
let current = "";              // text for the Copy button
const $ = (id) => document.getElementById(id);

// API 1: random quote (no key needed) -> { quote, author }
async function fetchQuote() {
  const res = await fetch("https://dummyjson.com/quotes/random");
  if (!res.ok) throw new Error("Quote request failed");
  const d = await res.json();
  return { text: "\u201C" + d.quote + "\u201D", sub: "\u2014 " + d.author, punch: "" };
}

// API 2: random safe joke (no key needed) -> single or two-part joke
async function fetchJoke() {
  const res = await fetch("https://v2.jokeapi.dev/joke/Any?safe-mode");
  if (!res.ok) throw new Error("Joke request failed");
  const d = await res.json();
  if (d.error) throw new Error("No joke found");
  if (d.type === "twopart") return { text: d.setup, sub: "", punch: d.delivery };
  return { text: d.joke, sub: "", punch: "" };
}

async function load() {
  $("status").textContent = "";
  $("next").disabled = true;
  try {
    const item = mode === "quote" ? await fetchQuote() : await fetchJoke();
    $("text").textContent = item.text;
    $("sub").textContent = item.sub;
    $("punch").textContent = item.punch;
    $("punch").hidden = !item.punch;
    current = [item.text, item.punch, item.sub].filter(Boolean).join("\n");
  } catch (err) {
    $("status").textContent = "Could not load a " + mode + ". Check your connection and press the button again.";
  } finally {
    $("next").disabled = false;
  }
}

function setMode(m) {
  mode = m;
  $("tabQuote").setAttribute("aria-pressed", m === "quote");
  $("tabJoke").setAttribute("aria-pressed", m === "joke");
  $("next").textContent = m === "quote" ? "New quote" : "New joke";
  load();
}

$("tabQuote").onclick = () => setMode("quote");
$("tabJoke").onclick = () => setMode("joke");
$("next").onclick = load;
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(current);
    $("status").textContent = "Copied";
  } catch (e) {
    $("status").textContent = "Copy is not available in this browser.";
  }
};

load();
