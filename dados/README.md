# Dados do projeto

Este projeto não depende de nenhum dataset baixado. Os dados fixos (cursos,
módulos, aulas, usuários de demonstração) são gerados via `backend/prisma/seed.js`
diretamente no banco SQLite (`backend/prisma/dev.db`, ignorado no Git — recriado
a cada `npm run seed`).

## Vídeos de demonstração

As aulas usam vídeos de domínio público/licença CC-BY (curtas-metragens
open-source da Blender Foundation — *Big Buck Bunny*, *Elephants Dream*,
*Sintel*, *Tears of Steel* — e clipes de exemplo do Google), hospedados
publicamente em `commondatastorage.googleapis.com/gtv-videos-bucket/sample/`.
É o mesmo conjunto de vídeos usado como padrão em demos de players de vídeo
open-source (video.js, Shaka Player, etc.).

Os vídeos **não são baixados nem versionados no repositório** — o player
customizado (`frontend/src/components/VideoPlayer.jsx`) consome a URL
diretamente via streaming HTTP, como aconteceria com uma CDN de vídeo real
em produção. As URLs completas estão em `backend/prisma/seed.js`.

## Imagens de capa dos cursos

As thumbnails dos cursos usam imagens públicas do Unsplash (licença livre para
uso), referenciadas por URL — também não versionadas localmente.
