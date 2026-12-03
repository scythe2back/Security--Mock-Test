# <img src="img/logo.svg" alt="" width="28"> Security+ SY0-701 Practice Exams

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

- Picture questions: network diagrams, logs, scan results, tables and charts to interpret, mixed into normal exams and study mode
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

```
index.html            page markup and calculator
css/styles.css        styles and themes
js/app.js             app logic
js/questions.js       encoded question bank (generated, do not edit)
img/logo.svg          logo and browser tab icon
tools/                build and validation scripts
data/                 readable question and picture source (not in the repository)
package.json          defines the build command
```

## Editing questions

The readable question source (`data/questions.src.js`, and `data/pictures.src.js` for the picture questions) is not included in the repository. If you have it:

1. Edit the files in `data/`.
2. With [Node.js](https://nodejs.org) installed, run:

   ```sh
   npm run build:questions
   ```

3. Refresh the page.

The build stops, leaving `js/questions.js` unchanged, if it finds duplicate questions, invalid answer numbers or missing explanations for multiple-choice and lab analysis questions. Less serious gaps are counted as warnings; run `npm run build:questions -- --warnings` to list them.

The question bank is encoded to discourage casual peeking. This is obfuscation, not security: anyone determined can still read the questions and answers in the browser.
