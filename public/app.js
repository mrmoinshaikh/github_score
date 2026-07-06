// GitScope Frontend Application Logic

// DOM References
const searchForm = document.getElementById('search-form');
const usernameInput = document.getElementById('username-input');
const loader = document.getElementById('loader');
const errorBanner = document.getElementById('error-banner');
const errorText = document.getElementById('error-text');
const dashboard = document.getElementById('dashboard');

// Profile DOM Elements
const userAvatar = document.getElementById('user-avatar');
const userName = document.getElementById('user-name');
const userLogin = document.getElementById('user-login');
const userBio = document.getElementById('user-bio');
const userCompany = document.getElementById('user-company');
const userLocation = document.getElementById('user-location');
const userJoined = document.getElementById('user-joined');
const userGithubLink = document.getElementById('user-github-link');
const detailCompanyWrapper = document.getElementById('detail-company-wrapper');
const detailLocationWrapper = document.getElementById('detail-location-wrapper');

// Stats Counters
const statRepos = document.getElementById('stat-repos');
const statStars = document.getElementById('stat-stars');
const statFollowers = document.getElementById('stat-followers');
const statFollowing = document.getElementById('stat-following');

// Languages and Repos
const languagesList = document.getElementById('languages-list');
const topReposList = document.getElementById('top-repos-list');

// Chart Instance Variable
let languagesChart = null;

// Premium palette for languages
const themeColors = [
  '#6366f1', // Indigo
  '#d946ef', // Fuchsia
  '#06b6d4', // Cyan
  '#8b5cf6', // Violet
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#ef4444', // Red
];

// Fallback GitHub Language Colors mapping
const githubLanguageColors = {
  javascript: '#f1e05a',
  typescript: '#3178c6',
  python: '#3572A5',
  java: '#b07219',
  html: '#e34c26',
  css: '#563d7c',
  c: '#555555',
  'c++': '#f34b7d',
  'c#': '#178600',
  ruby: '#701516',
  go: '#00ADD8',
  rust: '#dea584',
  php: '#4F5D95',
  swift: '#F05138',
  kotlin: '#A97BFF',
  shell: '#89e051',
};

// Form Submission Event
searchForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = usernameInput.value.trim();
  
  if (!username) return;

  // Reset UI State
  resetUI();
  showLoader();

  try {
    const response = await fetch(`/api/user/${username}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Failed to retrieve GitHub profile.');
    }

    // Populate Dashboard Data
    populateDashboard(data);
    
    // Show Dashboard
    hideLoader();
    dashboard.classList.remove('hidden');

  } catch (error) {
    console.error('Error fetching user stats:', error);
    hideLoader();
    showError(error.message);
  }
});

/**
 * Resets the UI components to initial state
 */
function resetUI() {
  errorBanner.classList.add('hidden');
  dashboard.classList.add('hidden');
}

/**
 * Shows loader
 */
function showLoader() {
  loader.classList.remove('hidden');
}

/**
 * Hides loader
 */
function hideLoader() {
  loader.classList.add('hidden');
}

/**
 * Displays error message banner
 */
function showError(message) {
  errorText.textContent = message;
  errorBanner.classList.remove('hidden');
}

/**
 * Formats date from GitHub ISO format to "Joined Month Year"
 */
function formatDate(isoString) {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * Animates numerical counter values for a premium dashboard effect
 */
function animateCounter(element, targetValue) {
  const duration = 1000; // 1s animation
  const startTime = performance.now();
  const startValue = 0;

  function updateCount(currentTime) {
    const elapsedTime = currentTime - startTime;
    if (elapsedTime >= duration) {
      element.textContent = targetValue.toLocaleString();
      return;
    }
    const progress = elapsedTime / duration;
    // Ease out cubic
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    const currentValue = Math.floor(startValue + (targetValue - startValue) * easeProgress);
    element.textContent = currentValue.toLocaleString();
    requestAnimationFrame(updateCount);
  }

  requestAnimationFrame(updateCount);
}

/**
 * Populates all sections of the dashboard with fetched data
 */
function populateDashboard(data) {
  const { user, stats } = data;

  // 1. Profile Details Card
  userAvatar.src = user.avatar_url;
  userAvatar.alt = `${user.name}'s Avatar`;
  userName.textContent = user.name;
  userLogin.textContent = user.login;
  userBio.textContent = user.bio;
  userGithubLink.href = `https://github.com/${user.login}`;

  // Company detail handling
  if (user.company && user.company !== 'Not specified') {
    userCompany.textContent = user.company;
    detailCompanyWrapper.style.display = 'flex';
  } else {
    detailCompanyWrapper.style.display = 'none';
  }

  // Location detail handling
  if (user.location && user.location !== 'Not specified') {
    userLocation.textContent = user.location;
    detailLocationWrapper.style.display = 'flex';
  } else {
    detailLocationWrapper.style.display = 'none';
  }

  // Joined Date formatting
  userJoined.textContent = formatDate(user.created_at);

  // 2. Animate Counter Statistics
  animateCounter(statRepos, user.public_repos);
  animateCounter(statStars, stats.total_stars);
  animateCounter(statFollowers, user.followers);
  animateCounter(statFollowing, user.following);

  // 3. Render Languages Chart and Progress List
  renderLanguages(stats.languages);

  // 4. Render Top Repositories List
  renderTopRepositories(stats.top_repos);
}

/**
 * Returns a color for a specific programming language
 */
function getLanguageColor(langName, index) {
  const normalized = langName.toLowerCase();
  if (githubLanguageColors[normalized]) {
    return githubLanguageColors[normalized];
  }
  // Assign from theme palette index if not found
  return themeColors[index % themeColors.length];
}

/**
 * Renders language doughnut chart using Chart.js and detailed list indicators
 */
function renderLanguages(languages) {
  // Clear previous chart
  if (languagesChart) {
    languagesChart.destroy();
  }

  // Empty state handling for languages
  if (languages.length === 0) {
    languagesList.innerHTML = `<p class="text-muted" style="text-align:center; padding: 2rem 0;">No programming language data available.</p>`;
    // Display a blank chart or placeholder if needed
    const ctx = document.getElementById('languages-chart').getContext('2d');
    languagesChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['No Data'],
        datasets: [{
          data: [1],
          backgroundColor: ['rgba(255, 255, 255, 0.05)'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } }
      }
    });
    return;
  }

  // Aggregate Top 5 languages + others
  const displayLimit = 5;
  const topLanguages = languages.slice(0, displayLimit);
  let otherReposCount = 0;

  if (languages.length > displayLimit) {
    otherReposCount = languages.slice(displayLimit).reduce((sum, item) => sum + item.count, 0);
  }

  // Formulating datasets
  const chartLabels = topLanguages.map(l => l.name);
  const chartData = topLanguages.map(l => l.count);
  const chartColors = topLanguages.map((l, index) => getLanguageColor(l.name, index));

  if (otherReposCount > 0) {
    chartLabels.push('Others');
    chartData.push(otherReposCount);
    chartColors.push('#4b5563'); // Dark slate grey for others
  }

  // 1. Render Chart.js Doughnut Chart
  const ctx = document.getElementById('languages-chart').getContext('2d');
  languagesChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: chartLabels,
      datasets: [{
        data: chartData,
        backgroundColor: chartColors,
        borderWidth: 0,
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: {
          display: false // We use our custom list as custom legend instead
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const label = context.label || '';
              const value = context.parsed;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = Math.round((value / total) * 100);
              return ` ${label}: ${value} repos (${percentage}%)`;
            }
          },
          backgroundColor: '#1f2937',
          titleFont: { family: 'Outfit', size: 13 },
          bodyFont: { family: 'Plus Jakarta Sans', size: 12 },
          borderColor: 'rgba(255, 255, 255, 0.08)',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 8
        }
      }
    }
  });

  // 2. Render detailed legend list with percentages and bars
  languagesList.innerHTML = '';
  languages.forEach((lang, index) => {
    const color = getLanguageColor(lang.name, index);
    const itemHTML = `
      <div class="lang-item">
        <div class="lang-info">
          <div class="lang-name-group">
            <span class="lang-color-indicator" style="background-color: ${color}"></span>
            <span>${lang.name}</span>
          </div>
          <span class="lang-stats">${lang.count} ${lang.count === 1 ? 'repo' : 'repos'} (${lang.percentage}%)</span>
        </div>
        <div class="lang-bar-bg">
          <div class="lang-bar-fill" style="width: 0%; background-color: ${color}"></div>
        </div>
      </div>
    `;
    languagesList.insertAdjacentHTML('beforeend', itemHTML);
  });

  // Small delay to trigger transition animations
  setTimeout(() => {
    const bars = languagesList.querySelectorAll('.lang-bar-fill');
    languages.forEach((lang, index) => {
      if (bars[index]) {
        bars[index].style.width = `${lang.percentage}%`;
      }
    });
  }, 100);
}

/**
 * Renders Top 5 repositories list
 */
function renderTopRepositories(repos) {
  topReposList.innerHTML = '';

  if (repos.length === 0) {
    topReposList.innerHTML = `<p class="text-muted" style="text-align:center; padding: 2rem 0;">No repositories found.</p>`;
    return;
  }

  repos.forEach(repo => {
    const langColor = repo.language !== 'N/A' ? getLanguageColor(repo.language, 0) : '#6b7280';
    const cardHTML = `
      <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="repo-list-item">
        <div class="repo-header">
          <h4 class="repo-name">${repo.name}</h4>
          <span class="repo-lang-badge" style="font-size: 0.75rem; font-weight:600; color: var(--text-secondary)">
            <span class="lang-color-indicator" style="background-color: ${langColor}"></span>
            ${repo.language}
          </span>
        </div>
        <p class="repo-desc">${repo.description}</p>
        <div class="repo-meta">
          <div class="meta-item">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span>${repo.stargazers_count}</span>
          </div>
          <div class="meta-item">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
              <path fill-rule="evenodd" d="M6 5a3 3 0 00-3 3v8a3 3 0 003 3h8a3 3 0 003-3V8a3 3 0 00-3-3H6zm4 6a1 1 0 100-2 1 1 0 000 2zM9 8a1 1 0 011-1h2a1 1 0 110 2h-2a1 1 0 01-1-1z" clip-rule="evenodd" />
            </svg>
            <span>${repo.forks_count}</span>
          </div>
        </div>
      </a>
    `;
    topReposList.insertAdjacentHTML('beforeend', cardHTML);
  });
}
