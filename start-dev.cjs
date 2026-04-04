const { spawn } = require('child_process'); spawn('npx', ['vite', 'dev', '--host', '0.0.0.0', '--port', '5180'], { stdio: 'inherit', shell: true }); 
