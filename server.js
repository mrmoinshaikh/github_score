import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Simple in-memory cache
// Key: username (lowercase), Value: { data, expiresAt }
const cache = new Map();
const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Helper function to fetch data from GitHub API with authentication and proper User-Agent headers
 */
async function githubFetch(url) {
  const headers = {
    'User-Agent': 'github-profile-analyzer',
    'Accept': 'application/vnd.github.v3+json',
  };

  if (GITHUB_TOKEN) {
    headers['Authorization'] = `token ${GITHUB_TOKEN}`;
  }

  const response = await fetch(url, { headers });

  if (!response.ok) {
    if (response.status === 404) {
      const err = new Error('GitHub user not found.');
      err.status = 404;
      throw err;
    } else if (response.status === 403) {
      // Check if it's a rate limit issue
      const limitRemaining = response.headers.get('x-ratelimit-remaining');
      if (limitRemaining === '0') {
        const err = new Error('GitHub API rate limit exceeded. Please try again later or add a GITHUB_TOKEN to the backend.');
        err.status = 429;
        throw err;
      }
      const err = new Error('Forbidden access to GitHub API.');
      err.status = 403;
      throw err;
    } else {
      const err = new Error(`GitHub API error: ${response.statusText}`);
      err.status = response.status;
      throw err;
    }
  }

  return response.json();
}

/**
 * Endpoint to get processed GitHub profile stats
 */
app.get('/api/user/:username', async (req, res) => {
  const username = req.params.username.trim().toLowerCase();
  
  if (!username) {
    return res.status(400).json({ error: 'Username is required.' });
  }

  // Check cache
  const cachedItem = cache.get(username);
  if (cachedItem && cachedItem.expiresAt > Date.now()) {
    console.log(`[Cache Hit] Serving stats for: ${username}`);
    return res.json(cachedItem.data);
  }

  console.log(`[Cache Miss] Fetching data for: ${username}`);

  try {
    // 1. Fetch User Profile Details
    const profile = await githubFetch(`https://api.github.com/users/${username}`);

    // 2. Fetch User Repositories (handles pagination up to 3 pages / 300 repos)
    const publicReposCount = profile.public_repos;
    const pagesToFetch = Math.min(3, Math.ceil(publicReposCount / 100));
    
    let repositories = [];
    
    if (publicReposCount > 0) {
      const repoPromises = [];
      for (let page = 1; page <= pagesToFetch; page++) {
        repoPromises.push(
          githubFetch(`https://api.github.com/users/${username}/repos?per_page=100&page=${page}`)
        );
      }
      
      const results = await Promise.all(repoPromises);
      repositories = results.flat();
    }

    // 3. Process Data
    // Total stars across all repositories
    const totalStars = repositories.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);

    // Languages distribution
    const languageCounts = {};
    let totalLanguageReposCount = 0;

    repositories.forEach(repo => {
      if (repo.language) {
        languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
        totalLanguageReposCount++;
      }
    });

    const languages = Object.entries(languageCounts)
      .map(([name, count]) => ({
        name,
        count,
        percentage: totalLanguageReposCount > 0 ? Math.round((count / totalLanguageReposCount) * 100) : 0
      }))
      .sort((a, b) => b.count - a.count);

    // Top repositories (sorted by stars highest first)
    const sortedRepos = [...repositories].sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));
    const topRepos = sortedRepos.slice(0, 5).map(repo => ({
      name: repo.name,
      html_url: repo.html_url,
      description: repo.description || 'No description provided.',
      stargazers_count: repo.stargazers_count || 0,
      forks_count: repo.forks_count || 0,
      language: repo.language || 'N/A'
    }));

    // Construct response data
    const dashboardData = {
      user: {
        avatar_url: profile.avatar_url,
        name: profile.name || profile.login,
        login: profile.login,
        bio: profile.bio || 'No bio available.',
        company: profile.company || 'Not specified',
        location: profile.location || 'Not specified',
        followers: profile.followers,
        following: profile.following,
        public_repos: profile.public_repos,
        created_at: profile.created_at
      },
      stats: {
        total_stars: totalStars,
        languages,
        top_repos: topRepos
      }
    };

    // Cache the result
    cache.set(username, {
      data: dashboardData,
      expiresAt: Date.now() + CACHE_DURATION_MS
    });

    res.json(dashboardData);
  } catch (error) {
    console.error(`Error processing profile for ${username}:`, error.message);
    const statusCode = error.status || 500;
    res.status(statusCode).json({ error: error.message || 'An error occurred while fetching GitHub profile.' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
