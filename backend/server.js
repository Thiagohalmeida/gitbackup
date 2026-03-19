import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Octokit } from 'octokit';
import { execFileSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);
const SOURCE_USERNAME = process.env.SOURCE_USERNAME || 'thiago-control';
const DEST_USERNAME = process.env.DEST_USERNAME || 'Thiagohalmeida';
const SOURCE_TOKEN = process.env.SOURCE_TOKEN;
const DEST_TOKEN = process.env.DEST_TOKEN;
const SYNC_INTERVAL_MS = Number(process.env.SYNC_INTERVAL || 360) * 60 * 1000;
const TEMP_DIR = path.join(os.tmpdir(), 'github-sync-mirror');

if (!SOURCE_TOKEN || !DEST_TOKEN) {
  throw new Error('SOURCE_TOKEN e DEST_TOKEN precisam estar definidos no backend/.env');
}

if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

app.use(cors());
app.use(express.json());

const sourceOctokit = new Octokit({ auth: SOURCE_TOKEN });
const destOctokit = new Octokit({ auth: DEST_TOKEN });

async function getAccessibleRepos(octokit, username) {
  const authUser = await octokit.rest.users.getAuthenticated();
  const authLogin = authUser.data.login?.toLowerCase();
  const targetLogin = username.toLowerCase();

  if (authLogin === targetLogin) {
    return octokit.paginate('GET /user/repos', {
      affiliation: 'owner',
      visibility: 'all',
      per_page: 100,
      sort: 'updated',
      direction: 'desc'
    });
  }

  return octokit.paginate('GET /users/{username}/repos', {
    username,
    type: 'owner',
    per_page: 100,
    sort: 'updated',
    direction: 'desc'
  });
}

function toRepoSummary(repo) {
  return {
    id: repo.id,
    name: repo.name,
    url: repo.html_url,
    clone_url: repo.clone_url,
    ssh_url: repo.ssh_url,
    private: repo.private,
    description: repo.description,
    language: repo.language,
    stars: repo.stargazers_count,
    updated_at: repo.updated_at
  };
}

function normalizeRepoInput(repoInput, defaultOwner) {
  const rawValue = String(repoInput || '').trim();

  if (!rawValue) {
    throw new Error('Nome ou URL do repositório é obrigatório');
  }

  const githubUrlMatch = rawValue.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/i);
  if (githubUrlMatch) {
    return {
      owner: githubUrlMatch[1],
      repo: githubUrlMatch[2]
    };
  }

  const ownerRepoMatch = rawValue.match(/^([^/\s]+)\/([^/\s]+)$/);
  if (ownerRepoMatch) {
    return {
      owner: ownerRepoMatch[1],
      repo: ownerRepoMatch[2].replace(/\.git$/i, '')
    };
  }

  return {
    owner: defaultOwner,
    repo: rawValue.replace(/\.git$/i, '')
  };
}

function buildAuthenticatedRepoUrl(owner, repo, token) {
  return `https://${encodeURIComponent(token)}@github.com/${owner}/${repo}.git`;
}

function removeDirectoryIfExists(targetPath) {
  if (fs.existsSync(targetPath)) {
    fs.rmSync(targetPath, { recursive: true, force: true });
  }
}

function runGitCommand(args) {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: 'pipe'
    });
  } catch (error) {
    const stderr = error.stderr?.toString().trim();
    const stdout = error.stdout?.toString().trim();
    throw new Error(stderr || stdout || error.message);
  }
}

async function ensureDestinationRepo(sourceRepo) {
  try {
    const existingRepo = await destOctokit.rest.repos.get({
      owner: DEST_USERNAME,
      repo: sourceRepo.name
    });

    return {
      repo: existingRepo.data,
      created: false
    };
  } catch (error) {
    if (error.status !== 404) {
      throw error;
    }
  }

  const createdRepo = await destOctokit.rest.repos.createForAuthenticatedUser({
    name: sourceRepo.name,
    description: sourceRepo.description,
    private: sourceRepo.private,
    auto_init: false
  });

  return {
    repo: createdRepo.data,
    created: true
  };
}

function mirrorRepository({ sourceOwner, sourceRepo, destOwner, destRepo }) {
  const repoPath = path.join(TEMP_DIR, `${sourceRepo}.git`);
  const sourceUrl = buildAuthenticatedRepoUrl(sourceOwner, sourceRepo, SOURCE_TOKEN);
  const destUrl = buildAuthenticatedRepoUrl(destOwner, destRepo, DEST_TOKEN);

  removeDirectoryIfExists(repoPath);

  try {
    runGitCommand(['clone', '--mirror', sourceUrl, repoPath]);
    runGitCommand(['--git-dir', repoPath, 'push', '--mirror', destUrl]);
  } finally {
    removeDirectoryIfExists(repoPath);
  }
}

async function syncSingleRepository(repoInput) {
  const normalized = normalizeRepoInput(repoInput, SOURCE_USERNAME);

  if (normalized.owner.toLowerCase() !== SOURCE_USERNAME.toLowerCase()) {
    throw new Error(`O repositório deve pertencer ao perfil de origem ${SOURCE_USERNAME}.`);
  }

  const sourceRepoResponse = await sourceOctokit.rest.repos.get({
    owner: normalized.owner,
    repo: normalized.repo
  });

  const sourceRepo = sourceRepoResponse.data;
  const { repo: destRepo, created } = await ensureDestinationRepo(sourceRepo);

  mirrorRepository({
    sourceOwner: normalized.owner,
    sourceRepo: sourceRepo.name,
    destOwner: DEST_USERNAME,
    destRepo: destRepo.name
  });

  return {
    name: sourceRepo.name,
    action: created ? 'created' : 'updated',
    status: 'success',
    url: destRepo.html_url,
    source_url: sourceRepo.html_url,
    dest_url: destRepo.html_url,
    private: sourceRepo.private
  };
}

async function syncAllRepositories() {
  const sourceRepos = await getAccessibleRepos(sourceOctokit, SOURCE_USERNAME);
  const results = [];

  for (const repo of sourceRepos) {
    try {
      const result = await syncSingleRepository(repo.name);
      results.push(result);
    } catch (error) {
      results.push({
        name: repo.name,
        action: 'failed',
        status: 'error',
        error: error.message
      });
    }
  }

  return results;
}

app.get('/api/repos/source', async (req, res) => {
  try {
    const repos = await getAccessibleRepos(sourceOctokit, SOURCE_USERNAME);
    res.json({
      success: true,
      count: repos.length,
      repos: repos.map(toRepoSummary)
    });
  } catch (error) {
    console.error('Erro ao listar repositórios da origem:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/repos/dest', async (req, res) => {
  try {
    const repos = await getAccessibleRepos(destOctokit, DEST_USERNAME);
    res.json({
      success: true,
      count: repos.length,
      repos: repos.map(toRepoSummary)
    });
  } catch (error) {
    console.error('Erro ao listar repositórios do destino:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/repos/compare', async (req, res) => {
  try {
    const sourceRepos = await getAccessibleRepos(sourceOctokit, SOURCE_USERNAME);
    const destRepos = await getAccessibleRepos(destOctokit, DEST_USERNAME);
    const destNames = new Set(destRepos.map((repo) => repo.name));
    const missing = sourceRepos.filter((repo) => !destNames.has(repo.name));
    const synced = sourceRepos.filter((repo) => destNames.has(repo.name));

    res.json({
      success: true,
      summary: {
        total_source: sourceRepos.length,
        total_dest: destRepos.length,
        synced_count: synced.length,
        missing_count: missing.length
      },
      synced: synced.map(toRepoSummary),
      missing: missing.map(toRepoSummary)
    });
  } catch (error) {
    console.error('Erro ao comparar repositórios:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/sync/single', async (req, res) => {
  const { repoName } = req.body;

  if (!repoName) {
    return res.status(400).json({
      success: false,
      error: 'Nome ou URL do repositório é obrigatório'
    });
  }

  try {
    const result = await syncSingleRepository(repoName);
    res.json({
      success: true,
      message: `Repositório ${result.name} sincronizado com sucesso!`,
      repo: result.name,
      action: result.action,
      source_url: result.source_url,
      dest_url: result.dest_url
    });
  } catch (error) {
    console.error(`Erro ao sincronizar ${repoName}:`, error.message);
    res.status(500).json({
      success: false,
      error: error.message,
      repo: repoName
    });
  }
});

app.post('/api/sync/all', async (req, res) => {
  try {
    const results = await syncAllRepositories();
    const syncedCount = results.filter((repo) => repo.status === 'success').length;
    const failedCount = results.filter((repo) => repo.status === 'error').length;
    const createdCount = results.filter((repo) => repo.action === 'created').length;
    const updatedCount = results.filter((repo) => repo.action === 'updated').length;

    res.json({
      success: failedCount === 0,
      message: `Sincronização concluída. ${syncedCount} repositório(s) processados, ${createdCount} criado(s), ${updatedCount} atualizado(s) e ${failedCount} com falha.`,
      synced_count: syncedCount,
      created_count: createdCount,
      updated_count: updatedCount,
      failed_count: failedCount,
      repos: results
    });
  } catch (error) {
    console.error('Erro ao sincronizar todos:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/status', async (req, res) => {
  try {
    const sourceRepos = await getAccessibleRepos(sourceOctokit, SOURCE_USERNAME);
    const destRepos = await getAccessibleRepos(destOctokit, DEST_USERNAME);
    const destNames = new Set(destRepos.map((repo) => repo.name));
    const missing = sourceRepos.filter((repo) => !destNames.has(repo.name)).length;
    const synced = sourceRepos.length - missing;
    const syncPercentage = sourceRepos.length === 0 ? '0.00' : ((synced / sourceRepos.length) * 100).toFixed(2);

    res.json({
      success: true,
      status: {
        source_username: SOURCE_USERNAME,
        dest_username: DEST_USERNAME,
        source_repos_total: sourceRepos.length,
        dest_repos_total: destRepos.length,
        repos_synced: synced,
        repos_pending: missing,
        sync_percentage: syncPercentage
      }
    });
  } catch (error) {
    console.error('Erro ao obter status:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

setInterval(async () => {
  console.log('[AGENDADOR] Iniciando sincronização automática...');

  try {
    const results = await syncAllRepositories();
    const syncedCount = results.filter((repo) => repo.status === 'success').length;
    const failedCount = results.filter((repo) => repo.status === 'error').length;
    console.log(`[AGENDADOR] Sincronização concluída. ${syncedCount} repositório(s) processados e ${failedCount} falha(s).`);
  } catch (error) {
    console.error('[AGENDADOR] Erro na sincronização automática:', error.message);
  }
}, SYNC_INTERVAL_MS);

const server = app.listen(PORT, () => {
  console.log(`
GitHub Sync Mirror - Backend iniciado
Servidor: http://localhost:${PORT}
Origem: ${SOURCE_USERNAME}
Destino: ${DEST_USERNAME}
Sincronização automática: a cada ${process.env.SYNC_INTERVAL || 360} minuto(s)
  `);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Porta ${PORT} já está em uso. Altere PORT no backend/.env ou finalize o processo atual.`);
    process.exit(1);
  }

  console.error('Erro ao iniciar o servidor:', error.message);
  process.exit(1);
});
