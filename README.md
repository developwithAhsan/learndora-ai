
# Learndora AI 🧭

Your intelligent academic compass powered by Gemini AI.

## ✨ Features
- **Knowledge Mapping**: Deep analysis of PDF textbooks.
- **Photo Solver**: Visual problem solving with high-fidelity LaTeX output.
- **Voice Assistant**: Real-time academic conversation with Gemini Live.
- **Study Guides**: Automatic chapter breakdowns and exam topics.
- **Focus Zone**: Pomodoro timer for deep work sessions.

## 🛠 Tech Stack
- **Frontend**: React 19, Tailwind CSS, Lucide React.
- **AI**: Google Gemini API (@google/genai).
- **Bundler**: Vite 6.
- **Storage**: Browser IndexedDB (Local & Secure).

## 🚀 Getting Started

### 1. Local Development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the root:
   ```env
   API_KEY=your_gemini_api_key_here
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

### 2. Pushing to GitHub
If you want to host this code on GitHub:
1. Create a new repository on [GitHub](https://github.com/new).
2. Follow these commands:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

### 3. Deploying to Railway
1. Push your code to a GitHub repository.
2. Connect your Railway account to GitHub.
3. Select this repository for deployment.
4. **Important**: Add the following Environment Variable in the Railway dashboard:
   - `API_KEY`: Your Google Gemini API Key.
   - `PORT`: 3000 (usually set by default).

## 🔒 Privacy & Security
Learndora AI is built with privacy-first principles. Your textbooks and documents are stored **locally** in your browser's IndexedDB. We never see your documents. AI processing is done through secure API calls to Google Gemini.

---
© 2024 Learndora AI. Explore the gift of knowledge.
