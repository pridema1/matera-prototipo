# Matera by Just

Landing page do empreendimento Matera by Just, da Construtora Just (Rua Barroso, 445 · Zona 03 · Maringá/PR).

**Prévia:** https://pridema1.github.io/matera-prototipo/

## Estrutura

- `index.html`: página principal
- `privacidade.html`: política de privacidade e cookies (LGPD)
- `css/style.css`: estilos
- `js/main.js`: animações, formulários e WhatsApp
- `assets/`: imagens

Site estático: não precisa de build nem de servidor especial.

## Ver localmente

Abra o `index.html` no navegador, ou rode na pasta do projeto:

```
python3 -m http.server 8000
```

e acesse http://localhost:8000

## Publicar

Envie todos os arquivos da pasta para a raiz da hospedagem (ou do domínio). Hoje a prévia fica no GitHub Pages: cada alteração na branch `main` é publicada sozinha.

## Onde mudar

- **WhatsApp:** `LEAD_WHATSAPP` no topo de `js/main.js` (só números, com 55 e DDD) e o número exibido no `index.html`.
- **E-mail dos leads:** `LEAD_EMAIL` em `js/main.js`. O envio usa o FormSubmit: no primeiro envio chega um e-mail de ativação nesse endereço, que precisa ser confirmado.
- **Textos e imagens:** direto no `index.html` e na pasta `assets/`.
- **Ao mudar CSS ou JS:** aumente o `?v=` dos links no `index.html` para o navegador não usar a versão antiga.
