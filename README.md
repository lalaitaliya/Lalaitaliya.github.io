# Lalaitaliya.github.io

🌐 **Live Website:** [https://Lalaitaliya.github.io](https://Lalaitaliya.github.io)  
📂 **GitHub Repository:** [https://github.com/Lalaitaliya/Lalaitaliya.github.io](https://github.com/Lalaitaliya/Lalaitaliya.github.io)

---

## Overview

This is the personal portfolio website of **Lala Guluzade**, an undergraduate **Mathematics** student at **ADA University** in Baku, Azerbaijan. Built for **SITE 1101: Principles of Information Systems**, the website showcases my academic journey, personal background, hands-on engineering and outreach projects, and an interactive **FC Barcelona Penalty Shootout ("Play My CV")** game.

---

## Key Features

- **Home (`index.html`):** Full, uncropped personal portrait showcase, personal introduction, academic highlights (`635.3 / 700` SEC score, `2024 Kangaroo Mathematics Bronze Medal`, `IELTS 7.0`), and quick navigation.
- **About (`about.html`):** Personal story, future goals in Mathematics, Computing, Data, and Business, high school fun fact, education timeline (`D. Mammadzade Secondary School No. 232` & `ADA University`), technical skills, languages (`Azerbaijani`, `English`, `Turkish`), sports, and interests.
- **Projects (`projects.html`):** Three detailed project cards with role breakdowns, interactive video previews, embedded YouTube players, and direct YouTube links:
  1. **Logic Gates** (Breadboard NOT, OR, and AND gates)
  2. **Hour of Code** (Algorithm workshop *Bug Arena* at Lachin Region School No. 11)
  3. **Robotics: LEGO EV3 Line-Following Robot** (MakeCode autonomous tracking on a rectangular path and maze)
- **Play My CV (`play-cv.html`):** Interactive 60fps HTML5 Canvas penalty shootout featuring **Lionel Messi (#10)** in FC Barcelona's jersey at Camp Nou. Visitors aim and shoot directly with a mouse click or touchscreen tap/drag, earning **+250 points per goal** to sequentially unlock CV sections at **500, 1000, 1500, 2000, and 2500 points**.
- **Interactive Hobby Background (`js/cursor-particles.js`):** Real-time HTML5 Canvas particle field rendering stars and hobby symbols (football, music, cooking, swimming, mathematics, and telemetry) smoothly around the mouse cursor on desktop and touch points on mobile devices.
- **Fully Responsive Design:** Optimized for mobile phones, tablets, and desktop screens with a responsive navigation drawer and touch-friendly controls.

---

## Technologies Used

- **HTML5** — Semantic multi-page structure (`index.html`, `about.html`, `projects.html`, `play-cv.html`)
- **CSS3** — Custom properties, CSS Grid & Flexbox, glassmorphic cards, responsive breakpoints (`css/styles.css`, `css/game.css`)
- **JavaScript (ES6+)** — Modular scripts (`js/main.js`, `js/cursor-particles.js`, `js/penalty-game.js`) using `HTML5 Canvas 2D`, `requestAnimationFrame`, `IntersectionObserver`, and the `Web Audio API`
- **Git & GitHub Pages** — Version control and static site hosting

---

## Project Structure

```text
Lalaitaliya.github.io/
├── index.html              # Home page with full portrait & overview
├── about.html              # Personal story, timeline, skills & interests
├── projects.html           # 3 featured projects with YouTube previews & embeds
├── play-cv.html            # Interactive FC Barcelona Penalty Shootout CV game
├── README.md               # Project documentation & AI usage notes
├── css/
│   ├── styles.css          # Core typography, layout, navigation, cards & footer
│   └── game.css            # Penalty shootout arena & progressive unlock vault
├── js/
│   ├── main.js             # Mobile menu, scroll reveals & YouTube player loader
│   ├── cursor-particles.js # Interactive cursor/touch hobby symbol background
│   └── penalty-game.js     # 60fps Canvas penalty shootout & milestone logic
└── assets/
    └── images/
        └── lala.jpeg       # Personal profile photograph
```

---

## How to Run Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/Lalaitaliya/Lalaitaliya.github.io.git
   ```
2. Open the project folder in **VS Code**.
3. Open `index.html` directly in your browser or run with the **Live Server** extension in VS Code.

---

## AI Usage Documentation (SITE 1101)

In accordance with the **SITE 1101 Individual Project** guidelines:
- **Role of Generative AI:** Generative AI was used as a development collaborator in VS Code to help structure the modular HTML/CSS/JavaScript architecture, implement the `requestAnimationFrame` HTML5 Canvas animations (the interactive hobby cursor background and the FC Barcelona Penalty Shootout game), and ensure cross-device responsiveness.
- **Authenticity & Content Ownership:** All biographical text, academic achievements, high school story, project descriptions, personal roles, and personal photography belong authentically to **Lala Guluzade**.
- **Conversation Log:** The complete AI development conversation history has been preserved and exported as a Markdown (`.md`) file for course submission.

---

## Connect

- **GitHub:** [@Lalaitaliya](https://github.com/Lalaitaliya)
- **Instagram:** [@lalequluzadee](https://www.instagram.com/lalequluzadee/)
- **LinkedIn:** Lala Guluzade
