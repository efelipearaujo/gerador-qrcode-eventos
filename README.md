# 📱 EventContact - Wallpaper & vCard QR Code Generator

O **EventContact** é uma aplicação web moderna, rápida e **100% client-side** (sem necessidade de backend), desenhada especialmente para profissionais e desenvolvedores que participam de feiras de tecnologia, conferências e eventos corporativos de networking.

Ela permite preencher seus dados de contato, escolher o modelo exato do seu smartphone e gerar um **papel de parede para tela de bloqueio (Lock Screen Wallpaper)** em alta resolução com um **QR Code vCard (v3.0)** perfeitamente posicionado.

Ao acender a tela do seu celular, qualquer pessoa pode apontar a câmera e salvar seu contato completo diretamente na agenda do smartphone (iOS ou Android), sem precisar instalar nenhum aplicativo adicional.

---

## ✨ Funcionalidades Principais

1. **🔒 100% Client-Side & Privado:**
   - Nenhum dado de contato ou foto é enviado para servidores externos. Tudo é processado localmente no Canvas do seu navegador.
   - Totalmente compatível com **GitHub Pages** e hospedagens estáticas (Vercel, Netlify, Cloudflare Pages).

2. **📋 Formulário de Contato Completo:**
   - Nome Completo
   - Cargo / Ocupação e Empresa
   - Telefone / WhatsApp com código de área (+55)
   - E-mail profissional
   - Link de Perfil (LinkedIn, GitHub ou Portfolio)
   - Frase de Chamada / CTA (ex: *"Aponte a câmera para salvar meu contato"*)
   - Upload opcional de Foto de Perfil ou Logotipo da empresa (com recorte circular e anel de destaque).

3. **📱 Seletor de Resoluções Reais de Tela:**
   - **Apple iPhone:**
     - iPhone 15 / 16 / 14 Pro / 15 Pro (1179 × 2556 px)
     - iPhone 15 Pro Max / 16 Pro Max / 14 Pro Max (1290 × 2796 px)
     - iPhone 13 / 14 / 12 (1170 × 2532 px)
     - iPhone 13 mini / 12 mini (1080 × 2340 px)
     - iPhone SE / Modelos 16:9 (1080 × 1920 px)
   - **Samsung Galaxy:**
     - Galaxy S24 / S23 Ultra (1440 × 3120 px)
     - Galaxy S24+ / S23+ / Linha A (1080 × 2340 px)
   - **Android / Xiaomi / Motorola:**
     - Proporções 20:9 (1080 × 2400 px), 20.5:9 e 19.5:9
   - **⚡ Detecção Automática:** Botão para detectar a resolução nativa e densidade de pixels (`devicePixelRatio`) do seu aparelho atual.
   - **Personalizado:** Insira qualquer largura e altura manual em pixels.

4. **🛡️ Respeito Inteligente às Safe Zones:**
   - **Topo (30% superior):** Mantém área livre para relógio nativo, data, widgets e Dynamic Island/Notch.
   - **Centro (Terço Central):** Conteúdo com contraste premium, tipografia nítida e QR Code legível.
   - **Base (20% inferior):** Espaço livre para atalhos nativos (lanterna, câmera, barra de navegação e leitor de digitais).
   - **Ajuste Fino Vertical:** Slider para subir ou descer o bloco de contato caso você use widgets adicionais na tela de bloqueio.

5. **🎨 Temas e Personalização:**
   - **Dark OLED:** Fundo preto puro `#000000` para economia de energia em telas AMOLED/OLED.
   - **Carbon Dark:** Cinza chumbo moderno com gradiente sutil.
   - **Neon Violet:** Gradiente roxo futurista.
   - **Midnight Blue:** Estilo executivo azul marinho escuro.
   - **Sunset Glow:** Gradiente quente elegante.
   - **Emerald:** Tema verde esmeralda refinado.
   - **Cyber Gold:** Tema dourado moderno.
   - **Crisp Light:** Fundo claro com tipografia e molduras de alto contraste.
   - **Paleta de Cores de Acento:** Seletor de cores para detalhes, anéis e bordas.
   - **Card Glassmorphism:** Opção de ligar/desligar a moldura translúcida ao redor dos dados.

6. **👁️ Mockup Interativo em Tempo Real:**
   - Pré-visualização instantânea em uma moldura de smartphone realista.
   - Alternância de simulação de tela de bloqueio: **iOS**, **Android** ou **Ocultar**.

7. **💾 Exportação & Compartilhamento:**
   - **Baixar Wallpaper (PNG)** em resolução nativa em alta definição.
   - **Baixar vCard (.vcf)** avulso para importação direta.
   - **Baixar QR Code avulso (PNG)** em alta resolução (1000×1000 px).
   - **Compartilhar via Web Share API** (para enviar diretamente por AirDrop, WhatsApp ou salvar nas Fotos).

---

## 🚀 Como Executar Localmente

Como o projeto é 100% estático, você só precisa abrir o arquivo `index.html` em qualquer navegador moderno:

```bash
# Opção 1: Abrir diretamente no navegador (Mac)
open index.html

# Opção 2: Usar um servidor local simples (Python 3)
python3 -m http.server 8000
# Acesse http://localhost:8000 no navegador

# Opção 3: Usar npx serve / live-server
npx serve .
```

---

## 🌐 Como Publicar no GitHub Pages

1. Crie um repositório no seu GitHub (ex: `eventcontact-generator`).
2. Faça commit e push dos arquivos:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit EventContact wallpaper generator"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/eventcontact-generator.git
   git push -u origin main
   ```
3. No GitHub, acesse **Settings** > **Pages**.
4. Em **Source**, selecione o branch `main` e a pasta `/ (root)`.
5. Clique em **Save**. Em instantes seu gerador estará online na URL `https://SEU-USUARIO.github.io/eventcontact-generator/`!

---

## 🛠️ Tecnologias Utilizadas

- **HTML5 Canvas 2D API** (renderização gráfica de alto desempenho em pixels nativos)
- **Vanilla JavaScript (ES6+)** (gestão de estado reativa, debounce, manipulação de Blobs)
- **Tailwind CSS (CDN)** (design responsivo e estilização moderna)
- **QRCode.js** (geração de QR Code compatível com vCard 3.0 e correção de erro Q)
- **Lucide Icons** (ícones vetoriais modernos)
- **Google Fonts** (fontes *Plus Jakarta Sans* e *Outfit*)
