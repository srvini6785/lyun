const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const baseConfigPath = path.join(root, 'electron-builder.json');
const generatedConfigPath = path.join(root, '.electron-builder.generated.json');
const config = JSON.parse(fs.readFileSync(baseConfigPath, 'utf8'));
const owner = process.env.LYUN_GITHUB_OWNER || 'srvini6785';
const repo = process.env.LYUN_GITHUB_REPO || 'lyun';
config.publish = [{ provider: 'github', owner, repo, releaseType: 'release' }];
fs.writeFileSync(generatedConfigPath, JSON.stringify(config, null, 2));

const builderCli = path.join(root, 'node_modules', 'electron-builder', 'out', 'cli', 'cli.js');

try {
  execFileSync(process.execPath, [builderCli, '--config', generatedConfigPath, '--win', 'nsis'], { cwd: root, stdio: 'inherit', env: process.env });
} finally {
  if (fs.existsSync(generatedConfigPath)) fs.unlinkSync(generatedConfigPath);
}
