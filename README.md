# Password Strength Checker

A responsive password checker that evaluates passwords locally in the browser. Passwords are never sent to a server or saved in browser storage.

## Features

- Real-time strength assessment and progress indicator.
- Five live password requirement checks.
- Show or hide the password.
- Suggestions for missing requirements, common passwords and predictable sequences.
- Simple, responsive layout.

## Technologies

HTML5, CSS3 and vanilla JavaScript (ES6+). No dependencies or build tools are required.

## Project structure

```text
password-strength-checker/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## Run locally

Open `index.html` in a modern browser.

## Strength calculation

The checker counts five requirements: at least 8 characters, uppercase, lowercase, a number and a special character. Meeting zero or one is Weak, two or three is Medium, four is Strong and all five is Very Strong. Passwords under 6 characters are capped at Weak and passwords from 6–7 characters are capped at Medium. Known common passwords are always Weak, and predictable sequences lower the result by one level. The assessment runs entirely in the browser.

## Deploy

### GitHub

Create a repository, add these four files, and push them to the default branch. The site can be viewed through GitHub Pages by enabling Pages for that branch in the repository settings.

Repository: https://github.com/ghazanfarmehmood132-web/password-strength-checker

### Vercel

Import the GitHub repository into Vercel and deploy it as a static site. No build command or output directory is needed; `index.html` is at the project root.

Live website: https://password-strength-checker-tan.vercel.app
