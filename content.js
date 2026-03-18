const novaImg = chrome.runtime.getURL("vampe.png");

const isYouTube = location.hostname.includes("youtube.com");


const style = document.createElement("style");

style.innerHTML = `
  html, body {
    background-image: url('${novaImg}') !important;
    background-size: cover !important;
    background-repeat: no-repeat !important;
    background-attachment: fixed !important;
  }
`;

function garantirStyle() {
  if (!document.head) return;

  if (!document.head.contains(style)) {
    document.head.appendChild(style);
  }
}



function aplicarFundoPadrao() {
  [document.documentElement, document.body].forEach(el => {
    if (el) {
      el.style.backgroundImage = `url('${novaImg}')`;
      el.style.backgroundSize = "cover";
      el.style.backgroundRepeat = "no-repeat";
    }
  });
}


function aplicarFundoYouTube() {
  const ytTargets = [
    "ytd-app",
    "#content",
    "#page-manager",
    "ytd-watch-flexy",
    "ytd-browse",
    "ytd-search",
    "ytd-watch-next-secondary-results-renderer"
  ];

  ytTargets.forEach(sel => {
    const el = document.querySelector(sel);
    if (el) {
      el.style.backgroundImage = `url('${novaImg}')`;
      el.style.backgroundSize = "cover";
      el.style.backgroundRepeat = "no-repeat";
    }
  });
}



function aplicarEmCards(el) {
  if (!el || el.nodeType !== 1) return;

  const computed = window.getComputedStyle(el);

  const hasBackground =
    computed.backgroundColor !== "rgba(0, 0, 0, 0)" ||
    computed.backgroundImage !== "none";

  const rect = el.getBoundingClientRect();

  const isCard =
    rect.width > 120 &&
    rect.height > 80 &&
    rect.width < window.innerWidth * 0.95;

  if (hasBackground && isCard) {
    el.style.backgroundImage = `url('${novaImg}')`;
    el.style.backgroundSize = "cover";
    el.style.backgroundRepeat = "no-repeat";
  }
}



function aplicarTudo() {
  garantirStyle();

  if (isYouTube) {
    aplicarFundoYouTube();
  } else {
    aplicarFundoPadrao();
  }

  document
    .querySelectorAll("div, section, article")
    .forEach(aplicarEmCards);
}



if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", aplicarTudo);
} else {
  aplicarTudo();
}



const observer = new MutationObserver((mutations) => {
  garantirStyle();

  if (isYouTube) {
    aplicarFundoYouTube();
  }

  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => {
      if (node.nodeType === 1) {
        aplicarEmCards(node);

        node.querySelectorAll &&
          node.querySelectorAll("div, section, article").forEach(aplicarEmCards);
      }
    });
  });
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true
});


function hookHistory() {
  const pushState = history.pushState;
  const replaceState = history.replaceState;

  function trigger() {
    setTimeout(() => {
      aplicarTudo();
    }, 500);
  }

  history.pushState = function () {
    pushState.apply(this, arguments);
    trigger();
  };

  history.replaceState = function () {
    replaceState.apply(this, arguments);
    trigger();
  };

  window.addEventListener("popstate", trigger);
}

hookHistory();


if (isYouTube) {
  window.addEventListener("yt-navigate-finish", () => {
    aplicarFundoYouTube();
  });
}


setInterval(() => {
  garantirStyle();

  if (isYouTube) {
    aplicarFundoYouTube();
  } else {
    aplicarFundoPadrao();
  }
}, 2000);