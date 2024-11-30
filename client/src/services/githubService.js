const GITHUB_TOKEN = import.meta.env.VITE_GITHUB_TOKEN;
const GITHUB_USERNAME = import.meta.env.VITE_GITHUB_USERNAME;
const PUBLIC_REPO = import.meta.env.VITE_PUBLIC_REPO;
const PRIVATE_REPO = import.meta.env.VITE_PRIVATE_REPO;
const BRANCH = import.meta.env.VITE_GITHUB_BRANCH;

if (!GITHUB_TOKEN || !GITHUB_USERNAME || !PUBLIC_REPO || !PRIVATE_REPO || !BRANCH) {
  console.error('Missing required GitHub configuration in environment variables');
}

export const githubService = {
  async saveTemplate(templateName, htmlContent, isPublic) {
    try {
      const REPO_NAME = isPublic ? PUBLIC_REPO : PRIVATE_REPO;

      // First check if file exists
      let sha;
      try {
        const checkResponse = await fetch(
          `https://api.github.com/repos/${GITHUB_USERNAME}/${REPO_NAME}/contents/templates/${templateName}.html`,
          {
            headers: {
              'Authorization': `token ${GITHUB_TOKEN}`,
              'Accept': 'application/vnd.github.v3+json'
            }
          }
        );
        if (checkResponse.ok) {
          const data = await checkResponse.json();
          sha = data.sha;
        }
      } catch (error) {
        // File doesn't exist, which is fine for new templates
      }

      // Create or update file
      const response = await fetch(
        `https://api.github.com/repos/${GITHUB_USERNAME}/${REPO_NAME}/contents/templates/${templateName}.html`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `token ${GITHUB_TOKEN}`,
            'Accept': 'application/vnd.github.v3+json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: `Add/Update email template: ${templateName}`,
            content: btoa(unescape(encodeURIComponent(htmlContent))), // Properly encode content to base64
            branch: BRANCH,
            ...(sha && { sha }) // Include sha if file exists
          })
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`GitHub API error: ${error.message}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error saving to GitHub:', error);
      throw error;
    }
  },

  // Add a method to test both repositories
  async testConnection() {
    try {
      // Test public repo
      const publicResponse = await fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/${PUBLIC_REPO}`, {
        headers: {
          'Authorization': `token ${GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      // Test private repo
      const privateResponse = await fetch(`https://api.github.com/repos/${GITHUB_USERNAME}/${PRIVATE_REPO}`, {
        headers: {
          'Authorization': `token ${GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });

      if (!publicResponse.ok) {
        throw new Error('Failed to connect to public repository');
      }

      if (!privateResponse.ok) {
        throw new Error('Failed to connect to private repository');
      }

      return {
        public: await publicResponse.json(),
        private: await privateResponse.json()
      };
    } catch (error) {
      console.error('GitHub connection test failed:', error);
      throw error;
    }
  }
}; 