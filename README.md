# 🤖 Mini Gemini Agent

A lightweight AI coding agent built with Node.js and the Google Gemini API (**100% Free!**).
Describe a coding task in plain English — the agent reads files, writes code, and explains what it built.

---

## ✨ Features

- 🧠 **Agentic loop** — Gemini keeps working until the task is done
- 📖 **Reads existing files** — understands your codebase before making changes
- 💾 **Writes & saves code** — creates real files on your machine
- 📁 **Lists directory contents** — knows what files exist
- 🎨 **Beautiful CLI** — colored terminal output
- 🆓 **Completely Free** — powered by Google Gemini free tier

---

## 🚀 Setup (5 minutes)

### 1. Install dependencies
```bash
npm install
```

### 2. Get your free Gemini API key
Go to 👉 https://aistudio.google.com/apikey
- Sign in with Google
- Click "Create API key in new project"
- Copy the key (starts with `AIzaSy...`)

### 3. Set your Gemini API key
```bash
export GEMINI_API_KEY=your_api_key_here
```

### 4. Run the agent
```bash
node agent.js
```

---

## 💬 Example Tasks

```
You → Write a function to reverse a string and save it to reverse.js
You → Create a to-do list app in a single HTML file
You → Write a JavaScript utility that fetches weather data from an API
You → Read my agent.js file and add more comments to explain it
```

---

## 🏗️ How It Works

1. You type a task in plain English
2. Gemini decides which tools to use (read file, write file, list files)
3. The **agentic loop** runs until the task is complete
4. Gemini saves the code and explains what it built

```
User Input → Gemini (thinks) → Uses Tools → Gemini (thinks again) → Done ✅
```

---

## 🛠️ Tech Stack

- **Runtime**: Node.js (ES Modules)
- **AI**: Google Gemini API (`gemini-2.0-flash-lite`) — Free tier
- **SDK**: `@google/generative-ai`
- **Tools**: File read, file write, directory listing

---

## 📁 Project Structure

```
mini-gemini-agent/
├── agent.js        ← Main CLI agent (all logic here)
├── package.json    ← Dependencies
└── README.md       ← You are here
```

---

Built as a portfolio project after completing **Claude Code in Action** 🎓