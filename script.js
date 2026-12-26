window.addEventListener("load", function () {
    document.getElementById("preloader").style.display = "none";
});

document.getElementById("first-btn").addEventListener("click", function () {
    document.getElementById("welcomePage").style.display = "none";
    document.getElementById("moodTracker").style.display = "block";
});

document.getElementById("calendar-btn").addEventListener("click", function () {
    document.getElementById("calendar").style.display = "block";
    document.getElementById("dashboard").style.display = "none";
    document.getElementById("calendar-btn").style.display = "none";
    document.getElementById("calendar-close-btn").style.display = "block";
});

document.getElementById("calendar-close-btn").addEventListener("click", function () {
    document.getElementById("calendar").style.display = "none";
    document.getElementById("dashboard").style.display = "grid";
    document.getElementById("calendar-btn").style.display = "block";
    document.getElementById("calendar-close-btn").style.display = "none";
});

const today = new Date().toLocaleDateString("en-CA");
let log = JSON.parse(localStorage.getItem("bloom-log")) || {};
let calendar = {
    date: new Date(),
    displayCalendar: function () {
        const year = this.date.getFullYear();
        const month = this.date.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const lastDay = new Date(year, month + 1, 0).getDate(); 
        const dates = document.getElementById("dates");

        document.getElementById("month-year").innerText =
            this.date.toLocaleString("en", { month: "long" }) + " " + year;
        dates.innerHTML = "";

        for (let i = 0; i < firstDay; i++) {
            dates.innerHTML += '<div class="empty"></div>';
        }

        for (let i = 1; i <= lastDay; i++) {
            const day = new Date(year, month, i).toLocaleDateString("en-CA");
            let flower = "";
            let style = "";

            if (log[day]) {
                flower = '<img src="flower-' + log[day] + '.png">';
            }
            if (day === today) {
                style = "today";
            }
            dates.innerHTML += '<div class="' + style + '">' + i + flower + "</div>";
        }
    },

    changeMonth: function (step) {
        this.date.setDate(1);
        this.date.setMonth(this.date.getMonth() + step);
        this.displayCalendar();
    }
};

function previousMonth() {
    calendar.changeMonth(-1);
}

function nextMonth() {
    calendar.changeMonth(1);
}

let quotes = {
    words: {
        bright: ["happy", "happiness", "joy", "smile"],
        calm: ["peace", "calm", "quiet", "silence"],
        flat: ["begin", "start", "change", "action"],
        tired: ["rest", "patience", "slowly", "time"],
        low: ["hope", "courage", "strength"]
    },

    fetchQuote: function (mood) {
        document.getElementById("quote-text").innerText = "Finding your quote...";
        document.getElementById("quote-author").innerText = "";

        fetch("https://dummyjson.com/quotes?limit=0")
            .then((response) => response.json())
            
            .then((data) => this.displayQuote(data, mood))
            .catch((error) => {
                console.log(error);
                document.getElementById("quote-text").innerText =
                    "Couldn't get a quote. Tap your mood to try again.";
            });
    },

    displayQuote: function (data, mood) {
        if (log[today] !== mood) {
            return;
        }

        let matches = data.quotes.filter((item) => {
            const itemWords = item.quote.toLowerCase().split(/\W+/);
            return this.words[mood].some((word) => itemWords.includes(word));
        });
        if (matches.length === 0) {
            matches = data.quotes;
        }

        const { quote, author } = matches[Math.floor(Math.random() * matches.length)];
        document.getElementById("quote-text").innerText = quote;
        document.getElementById("quote-author").innerText = "— " + author;
    }
};

let moods = {
    tips: {
        bright: "Lovely! Write down one thing that made today good.",
        calm: "Enjoy it. Try a slow walk without your phone.",
        flat: "Try a small change: fresh air, a song or a stretch.",
        tired: "Be gentle with yourself. Take a short break.",
        low: "It's okay to feel low. Consider messaging someone you trust."
    },

    displayMood: function (mood) {
        document.querySelectorAll(".cell").forEach((cell) => {
            cell.classList.remove("chosen");
        });
        document.getElementById(mood).classList.add("chosen");
        document.getElementById("recommendation").innerText = this.tips[mood];
        quotes.fetchQuote(mood);
    },

    saveMood: function (mood) {
        log[today] = mood;
        localStorage.setItem("bloom-log", JSON.stringify(log));
        this.displayMood(mood);
        calendar.displayCalendar();
    }
};

document.querySelectorAll(".cell").forEach((cell) => {
    cell.addEventListener("click", (e) => {
        moods.saveMood(cell.id);
    });
});

let breathing = {
    timer: null,

    techniques: {
        belly: [["Breathe in, belly rises", 4, 1.8], ["Breathe out slowly", 6, 1]],
        sigh: [["Breathe in through your nose", 2, 1.5], ["Sip in a little more", 1, 1.8], ["Long breath out", 6, 1]],
        box: [["Breathe in", 4, 1.8], ["Hold", 4, 1.8], ["Breathe out", 4, 1], ["Hold", 4, 1]],
        relax: [["Breathe in", 4, 1.8], ["Hold", 7, 1.8], ["Breathe out", 8, 1]]
    },

    moveCircle: function (seconds, size) {
        const circle = document.getElementById("circle");
        circle.style.transitionDuration = seconds + "s";
        circle.style.transform = "scale(" + size + ")";
    },

    runStep: function (number) {
        const steps = this.techniques[document.getElementById("technique").value];
        const [words, seconds, size] = steps[number % steps.length];

        document.getElementById("breath-text").innerText = words;
        this.moveCircle(seconds, size);
        this.timer = setTimeout(() => this.runStep(number + 1), seconds * 1000);
    },

    stop: function () {
        clearTimeout(this.timer);
        this.timer = null;
        this.moveCircle(1, 1);
        document.getElementById("breath-text").innerText = "Ready when you are";
        document.getElementById("breath-btn").innerText = "Start";
    }
};

document.getElementById("breath-btn").addEventListener("click", (e) => {
    if (breathing.timer) {
        breathing.stop();
    } else {
        e.target.innerText = "Stop";
        breathing.runStep(0);
    }
});

document.getElementById("technique").addEventListener("change", (e) => {
    breathing.stop();
});

let sounds = {
    fetchSound: function (search) {
        document.getElementById("sound-credit").innerText = "Searching...";

       fetch(
            "https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*" +
            "&generator=search&gsrnamespace=6&gsrlimit=30&prop=imageinfo&iiprop=url|size" +
            "&gsrsearch=filetype:audio " + search
          )
            .then((response) => response.json())

            .then((data) => this.playSound(data))

            .catch((error) => {
                console.log(error);
                document.getElementById("sound-credit").innerText =
                    "That didn't play. Try the button again.";
            });
    },

    playSound: function (data) {
        const list = Object.values(data.query.pages).filter(
            (page) => page.imageinfo[0].duration > 20
        );
        const { url, descriptionurl } = list[Math.floor(Math.random() * list.length)].imageinfo[0];
        const player = document.getElementById("player");

        player.src = url;
        document.getElementById("sound-credit").innerHTML =
            '<a href="' + descriptionurl + '" target="_blank">Source and credit</a>';
        return player.play();
    }
};

document.getElementById("sound-btn").addEventListener("click", (e) => {
    sounds.fetchSound(document.getElementById("sound").value);
});
localStorage.removeItem("bloom-notes");
if (log[today]) {
    moods.displayMood(log[today]);
}
calendar.displayCalendar();