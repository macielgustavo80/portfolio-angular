import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';

// O Pages serve a aplicação também ao abrir uma rota diretamente.
mkdirSync('../docs/gestao', { recursive: true });
copyFileSync('../docs/index.html', '../docs/gestao/index.html');
copyFileSync('../docs/index.html', '../docs/404.html');
writeFileSync('../docs/.nojekyll', '');
