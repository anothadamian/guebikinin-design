const LETTER = "Naya,\n\nI’m sorry for not listening as carefully as I should have. You deserved patience and honesty, and I want to do better at giving you both.\n\nTake as much time as you need. You don’t owe me a quick answer. If you ever want to talk, I’ll listen first and give you room to say what you feel.\n\nI’m grateful for the little things we’ve shared: the laughter, the familiar silences, and the moments that made an ordinary day feel warm. I hope I can show you, in small and steady ways, how much those moments mean to me.\n\nWith love,\nKen";
const PHOTO = "../public/photos/ken-naya-couple.jpg";
const app = document.getElementById("app");
let screen = "opening";
const stack = [];

const pill = (label, action, extra = "") => `<button class="pill ${extra}" type="button" data-action="${action}">${label}</button>`;
const back = () => pill("Back", "back", "small back-inline");

const screens = {
  opening: () => `<section class="screen center opening"><h1 class="script"><span class="write">I'm Sorry, Love...</span></h1><p>A space to clear the air, share my heart, and bridge the gap between us</p>${pill("Start", "envelope")}</section>`,
  envelope: () => `<section class="screen center envelope-screen"><div class="envelope" role="img" aria-label="A closed letter"><span class="envelope-flap"></span></div><div class="choice-stack">${pill("Read", "letter", "small")}${pill("I need more time", "time", "small")}</div></section>`,
  time: () => `<section class="screen center space-screen"><h1 class="script"><span class="write">Take all the time you need to process, love</span></h1><div class="space-row"><p class="space-message">I respect your space. Please take the time you need.</p><div class="character-space" aria-hidden="true"></div></div>${back()}</section>`,
  letter: () => `<section class="screen letter-screen"><div class="letter-wrap"><h1 class="script"><span class="write">I'm Sorry</span></h1><figure class="memory"><img src="${PHOTO}" alt="Naya and Ken together" /></figure><p class="letter-intro">For you, Naya.</p><p class="letter-copy" id="letter-copy"></p><div class="letter-actions">${back()}${pill("Continue", "question", "small")}</div></div></section>`,
  question: () => `<section class="screen center question"><h1 class="script"><span class="write">Will you forgive me, my love?</span></h1><div class="question-row">${pill("Yes", "yes", "small")}<div class="character-space" aria-hidden="true"></div>${pill("I need more time", "time", "small")}</div>${back()}</section>`,
  yes: () => `<section class="screen center yes"><h1 class="script"><span class="write">Yesss!!!</span></h1><div class="character-space" aria-hidden="true"></div><p>Thank you, Naya. We can take things slowly. 💙</p>${pill("Continue", "promise", "small")}${back()}</section>`,
  promise: () => `<section class="screen center promise"><h1 class="script"><span class="write">I Promise</span></h1><div class="character-space" aria-hidden="true"></div><p>I'll learn from my mistakes and try to be a better friend.</p>${back()}</section>`
};

function render(restoreScroll = 0) {
  app.innerHTML = screens[screen]();
  if (screen === "letter") document.getElementById("letter-copy").textContent = LETTER;
  requestAnimationFrame(() => window.scrollTo(0, restoreScroll));
}

app.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  if (action === "back") {
    const previous = stack.pop();
    if (!previous) return;
    screen = previous.screen;
    render(previous.scroll);
    return;
  }
  stack.push({screen, scroll: window.scrollY});
  screen = action;
  render();
});

render();
