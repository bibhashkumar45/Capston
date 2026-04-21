const { spawn } = require('child_process');
const path = require('path');
function runPython(scriptName, payload) {
  return new Promise((resolve, reject) => {
    const scriptPath = path.resolve(__dirname, '../../../ml-model', scriptName);
    const pythonProcess = spawn('python', [scriptPath]);
    let stdout = ''; let stderr = '';
    pythonProcess.stdout.on('data', (d) => { stdout += d.toString(); });
    pythonProcess.stderr.on('data', (d) => { stderr += d.toString(); });
    pythonProcess.on('close', (code) => {
      if (code !== 0) return reject(new Error(stderr || `Python script failed with exit code ${code}`));
      try { resolve(JSON.parse(stdout)); } catch { reject(new Error('Invalid JSON output from model script')); }
    });
    pythonProcess.stdin.write(JSON.stringify(payload));
    pythonProcess.stdin.end();
  });
}
async function predictMigrationRisk(payload) { return runPython('predict.py', payload); }
module.exports = { predictMigrationRisk };
