# AetherTask - Premium Task Tracker Workspace

AetherTask is a modern, responsive, and glassmorphic frontend task tracker application built with **React** and **Vite**. It features high-fidelity visual feedback, real-time interactivity, search and filter features, persistent local storage, and was initialized using data parsed directly from the local `task_list.xlsx` spreadsheet.

## 🚀 Key Features

- **Initial Excel Dataset**: Synchronized on first load with tasks defined in `task_list.xlsx`:
  - `halo` (Owner: Keith, Progress: 50%, Period: 2026-01-01 to 2026-06-01)
  - `test` (Owner: Yuntao, Progress: 80%, Period: 2026-05-01 to 2026-08-01)
  - *Added a completed setup validation task to showcase completion styling immediately.*
- **Interactive Inline Progress**: Adjust completion percentage (0-100%) dynamically for any task using a custom slider. Card styles adapt instantly as progress changes.
- **Completion Highlighting**: Tasks that reach 100% completion automatically transition to an emerald glowing border and display a prominent **Completed** badge.
- **Form Operations**:
  - Add task modal: fields for Title (required), Description, Owner, Start Date, End Date, and initial Progress.
  - Edit task modal: edit any existing task property.
  - Delete task: instantly remove a task with verification.
- **Search, Filter & Sort Controls**:
  - Full-text search matching titles, descriptions, or owners.
  - Category filters: *All*, *Active* (progress < 100%), and *Completed* (progress = 100%).
  - Sort dynamically by *Title*, *Progress*, or *Created Date* in both ascending and descending orders.
- **Data Persistence**: Backed up in browser `localStorage`.
- **Reset Button**: Restore the task state to the initial Excel dataset at any time.

---

## 📁 Folder Structure

```text
task_tracker/
├── dist/                   # Production build outputs
├── public/                 # Static assets
├── src/
│   ├── assets/             # Images and design resources
│   ├── App.css             # Layout container overrides
│   ├── App.jsx             # Main dashboard logic & interactive elements
│   ├── index.css           # Premium glassmorphic design token system & styling
│   └── main.jsx            # Application entrypoint
├── index.html              # Shell HTML with Google Fonts & SEO optimizations
├── package.json            # Node.js project configuration and scripts
├── task_list.xlsx          # Initial Excel spreadsheet data source
├── vite.config.js          # Vite build parameters
└── README.md               # User documentation (this file)
```

---

## 💻 Local Setup Instructions

Follow these steps to run the application locally on your machine.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (version 18+ recommended).

### Installation & Execution

1. **Install Dependencies**:
   Open a terminal in the project directory and run:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   Start the local dev server with hot module reloading (HMR) by running:
   ```bash
   npm run dev
   ```
   *Your terminal will display the local URL (usually `http://localhost:5173`). Open this link in your browser.*

3. **Production Build & Preview**:
   If you wish to compile a production bundle and preview it locally, run:
   ```bash
   npm run build
   npm run preview
   ```

---

## 🎨 Tech Stack & Dependencies

- **Framework**: React 19
- **Build Tool**: Vite 6
- **Icons**: Lucide React
- **Styling**: Pure CSS3 (custom variables, HSL hues, backdrop-filter, flexbox, CSS grids)
- **Deployment**: Zero external bundle configurations required.
