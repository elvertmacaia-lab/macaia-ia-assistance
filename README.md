# MACAIA IA ASSISTANCE

Aplicação web progressiva (PWA) de demonstração, construída com HTML, CSS e JavaScript sem dependências de bibliotecas externas.

## Funcionalidades desta versão

- Interface responsiva para telemóveis e computadores.
- Perfil local com nome, fotografia e preferências guardadas no dispositivo.
- Chat demonstrativo com respostas básicas e pesquisa introdutória na Wikipédia quando existe ligação à internet.
- Pedido de geração de imagem a um serviço externo (a disponibilidade e as condições desse serviço podem mudar).
- Narração de texto através da API de voz do navegador. **Não gera ficheiros de vídeo.**
- Lista de atualizações carregada de `updates.json`.
- Cache básica dos ficheiros da aplicação para acesso offline limitado.

## Limitações importantes

Esta versão é um protótipo local, não um serviço de IA completo. Não inclui um modelo de linguagem avançado integrado, servidor, base de dados, autenticação segura, sincronização entre dispositivos, estatísticas globais ou pagamentos. O formulário de entrada é apenas demonstrativo; a palavra-passe não é validada por um servidor e não deve ser usada para proteger contas reais. O painel de demonstração não é uma área administrativa segura.

Não introduzas palavras-passe reais, dados bancários ou informação confidencial nesta versão.

## Como testar

1. Coloca todos os ficheiros desta pasta no mesmo diretório de um alojamento HTTPS estático, como GitHub Pages, Cloudflare Pages ou Netlify.
2. Abre o endereço HTTPS no navegador.
3. Introduz um nome, e-mail e palavra-passe de demonstração.
4. Para testar o modo offline, abre a aplicação uma vez com internet e depois tenta voltar a carregá-la sem ligação. Algumas funções externas deixam de funcionar offline.

Abrir diretamente `index.html` através de `file://` não ativa o Service Worker. É necessário HTTPS ou `localhost` para testar a instalação PWA e a cache offline.

## Ficheiros

- `index.html` — estrutura da interface.
- `styles.css` — estilos e adaptação móvel.
- `app.js` — lógica da aplicação.
- `manifest.json` — metadados PWA.
- `sw.js` — cache offline limitada.
- `updates.json` — histórico de versões.

## Próximas etapas para produção

Para transformar este protótipo num produto real, será necessário desenvolver um backend, autenticação com sessões seguras, base de dados, controlo de permissões no servidor, integração de um modelo de IA, sistema de pagamentos adequado ao mercado-alvo, política de privacidade e testes de segurança. Nunca coloques chaves secretas de API no JavaScript enviado ao navegador.
