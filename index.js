const gridcontainer = document.querySelector(".grid-container");
let cards = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16];
let firstCard, secondCard;
let lockBoard = false;
let score = 0;

// stopwatch utility -- tracks elapsed time and updates the .timer span
const stopwatch = {
    startTime: null,
    elapsed: 0,        // accumulated ms when paused
    intervalId: null,
    running: false,

    start() {
        if (this.running) return;
        this.running = true;
        this.startTime = Date.now();
        this.intervalId = setInterval(() => this.update(), 100);
    },

    stop() {
        if (!this.running) return;
        this.elapsed += Date.now() - this.startTime;
        clearInterval(this.intervalId);
        this.running = false;
    },

    reset() {
        clearInterval(this.intervalId);
        this.startTime = null;
        this.elapsed = 0;
        this.running = false;
        document.querySelector('.timer').textContent = '00:00.0';
    },

    update() {
        const now = Date.now();
        const total = this.elapsed + (this.running ? now - this.startTime : 0);
        const minutes = Math.floor(total / 60000);
        const seconds = Math.floor((total % 60000) / 1000);
        const tenths = Math.floor((total % 1000) / 100);
        document.querySelector('.timer').textContent =
            `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`;
    }
};

// show 0 time on load
stopwatch.reset();

// best-times persistence helpers (top entries)
const MAX_BEST_TIMES = 5; // keep track of the five fastest finishes

function getBestTimes() {
    const raw = localStorage.getItem('memoryBestTimes');
    return raw ? JSON.parse(raw) : [];
}

function setBestTimes(arr) {
    localStorage.setItem('memoryBestTimes', JSON.stringify(arr));
}

function formatMs(ms) {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const tenths = Math.floor((ms % 1000) / 100);
    return `${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}.${tenths}`;
}

function showBestTimes() {
    const list = getBestTimes();
    const elems = document.querySelectorAll('.best-list li');
    for (let i = 0; i < elems.length; i++) {
        elems[i].textContent = list[i] != null ? formatMs(list[i]) : '—';
    }
}

// initialize best times display
showBestTimes();

document.querySelector(".score").textContent = score;

fetch("./data/cards.json")
    .then((res) => res.json())
    .then((data) => {
        cards = [...data, ...data];
        shuffleCards();
        generateCards();
    });

function shuffleCards() {
 let currentIndex = cards.length,
 randomIndex,
 temporaryValue;
 while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex -= 1;
    temporaryValue = cards[currentIndex];
    cards[currentIndex] = cards[randomIndex];
    cards[randomIndex] = temporaryValue;
 }
}

function generateCards() {
    for (let card of cards) {
        const cardElement = document.createElement("div");
        cardElement. classList.add("card");
        cardElement. setAttribute("data-name", card.name);
        cardElement. innerHTML = `
        <div class="front">
        <img class="front-image" src="${card.image}" />
        </div>
        <div class="back"><div>
        `;
        gridcontainer.appendChild(cardElement);
        cardElement.addEventListener("click", flipCard);
    }
}
function flipCard() {
    if (lockBoard) return;
    if (this === firstCard) return;

    // start timing on the very first card click if not already running
    if (!stopwatch.running && stopwatch.elapsed === 0) {
        stopwatch.start();
    }

    this.classList.add("flipped");

    if (!firstCard) {
        firstCard = this;
        return;
    }
    secondCard = this;
    lockBoard = true;

    checkForMatch();
}

function checkForMatch() {
    let isMatch = firstCard.dataset.name === secondCard.dataset.name;
    if (isMatch){
        score++;
        document.querySelector(".score").textContent = score;
        disableCards();

        // if we matched every pair, stop the clock and congratulate
        if (score === cards.length / 2) {
            stopwatch.stop();
            // calculate final elapsed time in ms
            const elapsed = stopwatch.elapsed + (stopwatch.running ? Date.now() - stopwatch.startTime : 0);
            // update best-times list
            let times = getBestTimes();
            times.push(elapsed);
            times.sort((a,b)=>a-b);
            times = times.slice(0, MAX_BEST_TIMES); // keep top N fastest
            setBestTimes(times);
            showBestTimes();

            alert(`Congratulations! You finished in ${document.querySelector('.timer').textContent}`);
        }
       }   else {
        unflipCards();
       }
    }


function disableCards() {
    firstCard.removeEventListener("click", flipCard);
    secondCard.removeEventListener("click", flipCard);
    
    resetBoard();
}

unflipCards = () => {
    setTimeout(() => {
        firstCard.classList.remove("flipped");
        secondCard.classList.remove("flipped");
        resetBoard();
    }, 1000);
}

// clear the current pair and unlock the board so the player can keep going
function resetBoard() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
}
// restart the entire game (optional button handler)
function restart() {
    // clear board and score
    resetBoard();
    shuffleCards();
    score = 0;
    document.querySelector(".score").textContent = score;
    gridcontainer.innerHTML = "";
    generateCards();

    // reset timer display
    stopwatch.reset();
}

function Start() {
    // begin a fresh game and start timing
    restart();
    stopwatch.start();
}