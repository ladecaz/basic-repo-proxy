export default async function handler(req, res) {
  const { path } = req.query;
  const token = req.query.token || req.headers['x-token'];

  if (!token || token !== process.env.PROXY_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!path) {
    return res.status(400).json({ error: 'No path provided' });
  }

  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;
  const githubToken = process.env.GITHUB_TOKEN;

  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;

  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${githubToken}`,
      'Accept': 'application/vnd.github.raw+json',
    }
  });

  if (!response.ok) {
    return res.status(response.status).json({ error: 'File not found' });
  }

  const content = await response.text();
  res.status(200).send(content);
}
