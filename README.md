<div align="center">

# ⚡ FitTrack Pro

### Your All-in-One Gym Dashboard & AI Diet Advisor

![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-2.0+-000000?style=for-the-badge&logo=flask&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)

*A premium, dark-themed fitness application with real-time workout tracking, body measurement analytics, and an AI-powered nutrition advisor.*

</div>

---

## 🎯 Overview

FitTrack Pro is a full-stack gym management application designed to help users track their fitness journey comprehensively. It combines interactive data visualization, workout logging, body composition tracking, and an intelligent diet advisor powered by Google's Gemini AI (with an offline fallback engine).

## ✨ Key Features

### 📊 Dashboard
- **Stat Cards** — Total workouts, calories burned, weight change, workout streak
- **Weight Progress Chart** — Line chart tracking weight over time
- **Workout Frequency** — Bar chart showing weekly training consistency
- **Body Measurements Radar** — Visual comparison of body proportions
- **Workout Distribution** — Doughnut chart of training type breakdown
- **Recent Workouts Table** — Quick view of latest sessions

### 🏋️ Workout Logger
- Log workouts with type, duration, and calories
- Add individual exercises with sets, reps, and weight
- View all 126+ logged sessions in a card grid layout
- Color-coded workout type badges (Chest, Back, Legs, Arms, Shoulders, Cardio)

### 📈 Growth Tracker
- **Weight Progress** — Track weight gain/loss trends over 6 months
- **Body Fat %** — Monitor body composition changes
- **Arm & Chest Measurements** — Track muscle growth
- **Personal Records** — View your all-time bests for each exercise
- Add new body measurements with a modal form

### 🤖 AI Diet Advisor (Advanced)
- **Split-Panel Layout** — AI chat on the left, nutrition dashboard on the right
- **Typewriter Effect** — AI responses appear character-by-character with blinking cursor
- **Animated Macro Rings** — SVG circular progress for Protein, Carbs, Fats
- **Calorie Tracker** — Progress bar with shimmer animation and animated counters
- **Water Intake Tracker** — 8-glass interactive tracker with pop animations
- **Diet Score Ring** — Real-time score based on meals logged, water, and macros
- **Meal Logger** — Full modal form + one-click Quick Add presets
- **6 Quick Actions** — 7-Day Meal Plan, Macro Split, Smart Snacks, Peri-Workout, Supplements, Body Recomp
- **Rotating Nutrition Tips** — Auto-cycling tips every 5 seconds
- **Confetti Celebration** — Particle burst when hitting diet score milestones
- **Copy to Clipboard** — Copy any AI response with one click
- **Toast Notifications** — Success banner on meal logging
- **Auto-Refresh** — Nutrition data refreshes every 30 seconds

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite 6, React Router v6 |
| **Styling** | Vanilla CSS with dark theme, glassmorphism, neon accents |
| **Charts** | Chart.js via react-chartjs-2 |
| **Icons** | Lucide React |
| **Backend** | Python 3, Flask, Flask-CORS |
| **Database** | SQLite with SQLAlchemy ORM |
| **AI** | Google Gemini API (with rule-based offline fallback) |

## 📁 Project Structure

```
FitTrack/
├── backend/
│   ├── app.py              # Flask REST API (6 endpoint groups)
│   ├── models.py           # SQLAlchemy models (Member, Workout, Exercise, BodyMeasurement)
│   ├── diet_ai.py          # Gemini API + rule-based diet advisor
│   ├── seed_data.py        # 6 months of realistic sample data
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx      # Stats, charts, recent workouts
│   │   │   ├── Workouts.jsx       # Workout cards + log modal
│   │   │   ├── GrowthTracker.jsx  # Measurement charts + PRs
│   │   │   └── DietAdvisor.jsx    # Advanced AI diet advisor
│   │   ├── components/Layout/     # Sidebar, Navbar, Layout
│   │   ├── services/api.js        # API client
│   │   ├── context/GymContext.jsx # React Context
│   │   ├── App.jsx                # Route definitions
│   │   ├── main.jsx               # Entry point
│   │   └── index.css              # Design system (2500+ lines)
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── .gitignore
```

## 🚀 Getting Started

### Prerequisites
- **Python 3.9+**
- **Node.js 18+**
- **npm**

### Installation

```bash
# Clone the repository
git clone https://github.com/Yash-kakade/FitTrack.git
cd FitTrack

# Backend setup
cd backend
pip install -r requirements.txt
python seed_data.py          # Seed database with sample data

# Frontend setup
cd ../frontend
npm install
```

### Running the Application

```bash
# Terminal 1: Start the backend
cd backend
python app.py                # Runs on http://localhost:5000

# Terminal 2: Start the frontend
cd frontend
npm run dev                  # Runs on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

### Optional: Enable Gemini AI

Set the `GEMINI_API_KEY` environment variable before starting the backend to enable real AI-powered diet responses:

```bash
# Windows
set GEMINI_API_KEY=your_api_key_here

# Linux/Mac
export GEMINI_API_KEY=your_api_key_here
```

Without the API key, the diet advisor uses a built-in rule-based engine that works fully offline.

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Dashboard stats, charts data |
| GET | `/api/workouts` | List workouts (paginated) |
| POST | `/api/workouts` | Log a new workout |
| GET | `/api/measurements` | All body measurements |
| POST | `/api/measurements` | Add measurement |
| GET | `/api/growth` | Growth data + personal records |
| GET | `/api/member` | Member profile |
| POST | `/api/diet/chat` | Send message to diet AI |
| GET | `/api/diet/nutrition` | Daily nutrition targets & consumed |
| POST | `/api/diet/log-meal` | Log a meal |
| POST | `/api/diet/water` | Track water intake |
| POST | `/api/diet/reset` | Reset daily diet log |

## 🎨 Design

- **Dark Theme** with deep navy/charcoal backgrounds
- **Neon Accents** — Cyan (#00f0ff), Green, Orange, Pink
- **Glassmorphism** — Frosted glass cards with backdrop blur
- **Premium Typography** — Inter font from Google Fonts
- **Micro-Animations** — Hover effects, transitions, and dynamic feedback
- **Responsive** — Adapts to desktop, tablet, and mobile

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

<div align="center">
  <strong>Built with ❤️ by Yash Kakade</strong>
</div>
