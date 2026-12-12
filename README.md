# Lalaitaliya.github.io

Live Website: https://Lalaitaliya.github.io  
GitHub Repository: https://github.com/Lalaitaliya/Lalaitaliya.github.io

---

## Overview

Personal portfolio website of **Lala Guluzade**, an undergraduate **Mathematics** student at **ADA University** in Baku, Azerbaijan, created for **SITE 1101: Principles of Information Systems**. It presents my personal introduction, future goals, high school story, academic milestones, technical skills, languages, engineering and outreach projects, and an interactive **FC Barcelona Penalty Shootout ("Play My CV")** game.

---

## Features

- **Dark Starfield Background (`js/cursor-particles.js`):** Black background with normal-sized white and warm yellow stars rendered via a smooth `requestAnimationFrame` canvas. Stars stay faint by default and become brighter and softly glowing around the mouse cursor on desktop and around the touch point on mobile phones, fading smoothly when moved away.
- **Home (`index.html`):** Full, uncropped personal portrait (`assets/images/lala.jpeg`), personal introduction, academic highlights (`635.3 / 700` SEC score, `2024 Kangaroo Mathematics Bronze Medal`, `IELTS 7.0`), and quick navigation.
- **About (`about.html`):** Personal introduction, future goals in Mathematics, Computing, Data, and Business, high school fun fact, education and achievements timeline (`ADA University` and `D. Mammadzade Secondary School No. 232`), technical skills (`Python`, `Microsoft Excel`, `Microsoft Office tools`, basic programming and problem-solving), languages (`Azerbaijani`, `English`, `Turkish`), sports (`1 year of swimming`), and interests (`Football`, `Music`, `Cooking and trying new recipes`).
- **Projects (`projects.html`):** Three detailed project cards with role lists, clickable YouTube video previews, embedded players, and direct links:
  1. **Logic Gates** (Breadboard NOT, OR, and AND gates)
  2. **Hour of Code** (Algorithm workshop *Bug Arena* at Lachin Region School No. 11)
  3. **Robotics: LEGO EV3 Line-Following Robot** (MakeCode autonomous tracking on a rectangular path and maze)
- **Play My CV (`play-cv.html` & `js/penalty-game.js`):** Interactive HTML5 Canvas penalty shootout featuring **Lionel Messi (#10)** in an FC Barcelona jersey at Camp Nou. Visitors aim and shoot with a mouse click or touchscreen tap/drag, earning **250 points per goal** to unlock CV sections at **500, 1000, 1500, 2000, and 2500 points**, with tuned goalkeeper reaction time, speed, and dive reach so well-aimed corner shots score most of the time while central or poorly aimed shots are usually saved.
- **Navigation & Footer Links:** Top-right GitHub, mail (`mailto:lguluzade27060@ada.edu.az`), and Instagram (`@lalequluzadee`) icons, plus `lguluzade27060@ada.edu.az` and Instagram in the footer across every page.

---

## Folder Structure

```text
Lalaitaliya.github.io/
├── index.html
├── about.html
├── projects.html
├── play-cv.html
├── README.md
├── css/
│   ├── styles.css
│   └── game.css
├── js/
│   ├── main.js
│   ├── cursor-particles.js
│   └── penalty-game.js
└── assets/
    └── images/
        └── lala.jpeg
```

---

## Technologies Used

- **HTML5** — Multi-page semantic structure
- **CSS3** — Dark theme styling, grid/flexbox layouts, and responsive breakpoints
- **JavaScript (ES6+)** — HTML5 Canvas 2D, `requestAnimationFrame`, pointer/touch controls, `IntersectionObserver`, and `Web Audio API`
- **Git & GitHub Pages** — Version control and static website hosting

---

## How to Run Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/Lalaitaliya/Lalaitaliya.github.io.git
   ```
2. Open the folder in **VS Code**.
3. Open `index.html` in a browser or launch it with the **Live Server** extension.

---

## AI Usage Documentation

For the **SITE 1101 Individual Project**:
- Generative AI assisted in VS Code with structuring modular HTML, CSS, and JavaScript files, implementing the `requestAnimationFrame` starfield and penalty shootout canvas animations, balancing game parameters, and refining responsive layouts.
- All personal information, academic results, stories, project descriptions, personal roles, and the personal photograph are authentic to **Lala Guluzade**.
- The full AI development chat has been saved and exported as a Markdown (`.md`) file for course submission.

---

## Contact & Links

- **Email:** [lguluzade27060@ada.edu.az](mailto:lguluzade27060@ada.edu.az)
- **Instagram:** [@lalequluzadee](https://www.instagram.com/lalequluzadee/)
- **GitHub:** [@Lalaitaliya](https://github.com/Lalaitaliya)
