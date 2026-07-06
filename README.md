# GitScope - GitHub Profile Analyzer

GitScope is a web application where users enter a GitHub username, and the application retrieves, aggregates, and visualizes useful statistics about that profile using the GitHub REST API.

The project features a **Node.js & Express** backend to handle rate-limiting, caching, and repository data processing, and a **Vanilla HTML/CSS/JS** client-side dashboard with interactive visualizations.

## Core Features
1. **Search GitHub User**: Fetch profile information seamlessly.
2. **Profile Information Display**: Show avatar, name, username, bio, company, location, joined date, and a direct link to GitHub.
3. **Interactive Language Analysis**: Analyzes repositories to build a responsive **Chart.js** doughnut chart and custom percentage progress bars for languages.
4. **Top Repositories**: Showcases the top 5 repositories ranked by stars.
5. **Numerical Metrics Counters**: Animated counters showing Public Repos, Followers, Following, and Total Stars (aggregated across repositories).
6. **Robust Error Handling**: Friendly warning alerts if the user does not exist or rate limits are reached.
7. **Performance Caching**: 5-minute in-memory backend cache to minimize API calls.

## Tech Stack
- **Backend**: Node.js, Express, CORS, dotenv
- **Frontend**: HTML5, Vanilla CSS3 (Custom Variables, Grids, backdrop blur), ES6 JavaScript
- **Libraries**: Chart.js (via CDN)

---

## Installation & Running Locally

### Prerequisites
- Node.js (v18.0.0 or higher recommended)

### 1. Setup the Project
Clone or copy the files into your directory, then install the dependencies:
```bash
npm install
```

### 2. Configure Environment Variables (Optional)
By default, the GitHub REST API limits unauthenticated requests to 60 per hour. To increase this limit to 5,000 requests per hour, you can use a GitHub Personal Access Token (PAT).

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Generate a classic token on GitHub (no scopes needed for public profiles): https://github.com/settings/tokens
3. Paste the token in `.env`:
   ```env
   GITHUB_TOKEN=your_personal_access_token_here
   PORT=3000
   ```

### 3. Start the Server
Start the production server:
```bash
npm start
```
Or start the dev server (with automatic reload on change):
```bash
npm run dev
```

The application will be running at **`http://localhost:3000`**. Open this address in your browser.
