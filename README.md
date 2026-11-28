# <img src="logo.svg" alt="" width="28"> Security+ SY0-701 Practice Exams

Full-length, randomized practice exams for CompTIA Security+ (SY0-701) that run in your browser. Plain HTML, CSS and JavaScript, with nothing to install.

This is an unofficial study tool. It is not affiliated with or endorsed by CompTIA.

## Features

**Exams**

Each exam has 90 items and a 90-minute timer: 4 performance-based questions (PBQs), 1 simulation lab and 85 multiple-choice questions.

| Mode | What you get |
|---|---|
| Normal | Official domain weights, drawn from 815 questions and 82 PBQs |
| Hard | Long scenarios with close answer choices, drawn from 224 questions and 14 PBQs |
| Tools focus | Questions about the official hardware and software list, such as Nmap, Wireshark and SIEM |

- Questions you have not seen are drawn first
- Flag questions, jump between them and review before submitting
- Built-in calculator
- Score by domain, with an explanation for every item
- Exam history (last 40 exams) with review and retake

**Study tools**

- **Study mode:** untimed multiple-choice practice with the explanation after each answer
- **Weak-area practice:** missed questions plus new ones from your weakest domains
- **Progress charts:** overall and per-domain scores across past exams
- **Simulation labs:** terminal, log analysis, configuration and code review exercises

Light and dark themes are included, and the layout adapts to phones.

## Getting started

1. Download or clone this repository.
2. Open `index.html` in a modern browser.

Keep the files in the same folder. An internet connection is only used to load the fonts.

## Your data

Progress is saved in your browser's local storage. Clearing site data removes it, and it does not follow you to another browser or device when you run the app from your own files.

## Project structure

| File | Purpose |
|---|---|
| `index.html` | Page markup and calculator |
| `styles.css` | Styles and themes |
| `script.js` | App logic |
| `questions.js` | Encoded question bank (generated, do not edit) |
| `build-questions.js` | Builds `questions.js` from the question source |
| `check-questions.js` | Validates the questions during the build |
| `logo.svg` | Logo and browser tab icon |

## Editing questions

The readable question source, `questions.src.js`, is not included in the repository. If you have it:

1. Edit `questions.src.js`.
2. With [Node.js](https://nodejs.org) installed, run:

   ```sh
   node build-questions.js
   ```

3. Refresh the page.

The build stops, leaving `questions.js` unchanged, if it finds duplicate questions, invalid answer numbers or missing explanations for multiple-choice and lab analysis questions. Less serious gaps are counted as warnings; run `node build-questions.js --warnings` to list them.

The question bank is encoded to discourage casual peeking. This is obfuscation, not security: anyone determined can still read the questions and answers in the browser.
