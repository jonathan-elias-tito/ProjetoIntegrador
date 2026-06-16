const fs = require('fs');
const path = require('path');

// Caminhos das pastas do seu projeto
const pastaAssets = path.join(__dirname, 'src', 'assets');
const arquivoComponente = path.join(__dirname, 'src', 'app', 'gerente-components', 'cardapio', 'cardapio.ts');

try {
  // 1. Lê todos os arquivos da pasta assets
  const arquivos = fs.readdirSync(pastaAssets);

  // 2. Filtra apenas arquivos de imagem (.jpg, .jpeg, .png, .webp)
  const imagens = arquivos
    .filter(file => /\.(jpg|jpeg|png|webp)$/i.test(file))
    .map(file => `    'assets/${file}'`);

  if (!fs.existsSync(arquivoComponente)) {
    console.error('❌ Erro: Arquivo cardapio.ts não encontrado no caminho especificado.');
    process.exit(1);
  }

  // 3. Lê o conteúdo atual do cardapio.ts
  let conteudoTs = fs.readFileSync(arquivoComponente, 'utf8');

  // 4. Expressão regular para encontrar o array imagensAssets
  const regexArray = /imagensAssets:\s*string\[\]\s*=\s*\[[\s\S]*?\];/;

  // 5. Monta o novo bloco de texto com as imagens encontradas
  const novoBlocoImagens = `imagensAssets: string[] = [\n${imagens.join(',\n')}\n  ];`;

  // 6. Substitui no arquivo
  conteudoTs = conteudoTs.replace(regexArray, novoBlocoImagens);
  fs.writeFileSync(arquivoComponente, conteudoTs, 'utf8');

  console.log(`✅ Sucesso! O cardapio.ts foi atualizado com ${imagens.length} imagens da pasta assets.`);
} catch (erro) {
  console.error('❌ Erro ao atualizar a lista de imagens:', erro);
}
