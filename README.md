<div align="center">

<h1>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo-escuro.png">
  <img src="docs/logo-claro.png" width="440" alt="MyRemote">
</picture>
</h1>

**Seu celular, tablet ou PC no lugar do controle remoto da TV Samsung.**

![Node.js](https://img.shields.io/badge/Node.js-20.11%2B-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-puro-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML-1%20arquivo-E34F26?style=for-the-badge&logo=html5&logoColor=white)
<br>
![Samsung](https://img.shields.io/badge/TV-Samsung%20Tizen-1428A0?style=for-the-badge&logo=samsung&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-instal%C3%A1vel-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)

[O que é](#o-que-é) ·
[Onde funciona](#onde-funciona) ·
[Como usar](#como-usar) ·
[Como funciona](#como-funciona) ·
[Segurança](#segurança) ·
[Problemas comuns](#problemas-comuns)

<img src="docs/capa.png" alt="Três celulares com o controle aberto: as setas no tema claro, o touchpad e a tela de digitar no tema escuro">

</div>

## O que é

Um controle remoto que abre no navegador. Ele nasceu para resolver um problema simples: o controle da TV quebrou.

Um programa pequeno roda no seu PC e conversa com a TV pela rede de casa. O celular só abre uma página, sem precisar instalar aplicativo, sem criar conta e sem pagar nada.

**Serve para:**

- usar a TV quando o controle quebrou, sumiu ou está sem pilha;
- digitar buscas com o teclado do celular, em vez de letra por letra na tela;
- abrir a Netflix, o YouTube e outros apps com um toque;
- deixar mais de uma pessoa da casa controlar a mesma TV.

## O que dá para fazer

| | Recurso | Detalhe |
|:-:|---|---|
| 🎯 | **Setas e OK** | Disco de navegação, com voltar, início e play/pause |
| 👆 | **Touchpad** | Gestos para navegar ou ponteiro de mouse, em apps que usam ponteiro |
| 🔢 | **Números** | Teclado numérico, traço para canais digitais e lista de canais |
| ⌨️ | **Texto** | O que você digita aparece no campo de busca aberto na TV |
| 🔊 | **Volume e canal** | Segure o botão para repetir |
| 🚀 | **Apps** | Até 11 atalhos, escolhidos entre os apps que a TV tem |
| ⏻ | **Ligar e desligar** | Ligar depende do modelo e da rede ([veja](#ligar-a-tv)) |
| 📲 | **Instalar como app** | No PC, no iPhone, no iPad e no Android ([veja](#3-deixe-à-mão)) |
| 🔳 | **QR code à mão** | No PC, um botão mostra o código de novo quando você quiser |
| ⚙️ | **Mais teclas** | Ajustes, fonte, guia, legenda, modo ambiente e teclas coloridas |

<p align="center">
<img src="docs/telas.png" alt="As quatro telas do controle: setas, touchpad, números e texto">
<br><br>
<img src="docs/opcoes.png" width="82%" alt="As janelas de mais teclas, escolha de aplicativos e troca de TV">
</p>

### Um desenho para cada tela

O layout muda conforme o aparelho e cabe inteiro na tela, sem rolar. Ele também acompanha o tema claro ou escuro do sistema.

<p align="center">
<img src="docs/formatos.png" alt="O controle no PC, no celular deitado e no tablet">
</p>

## Onde funciona

### Você precisa de

| Item | Requisito |
|---|---|
| **TV** | Samsung Smart TV com Tizen, que aceite controle pela rede na porta 8002. Em geral, modelos de 2018 em diante |
| **PC** | Windows com [Node.js](https://nodejs.org) 20.11 ou mais novo, ligado enquanto você usa o controle. No Mac e no Linux, `npm start` deve funcionar, mas ainda não foi testado |
| **Celular ou tablet** | Qualquer um com navegador atualizado: iPhone, iPad ou Android |
| **Rede** | TV, PC e celular na mesma rede. O PC pode estar no cabo e o resto no Wi-Fi |

> [!NOTE]
> Testado em uma Samsung Q60A (2021). Outros modelos devem funcionar, mas a Samsung muda detalhes entre anos, e alguns modelos podem recusar a conexão.

### Dá certo ou não?

| Situação | Funciona? | Por quê |
|---|:-:|---|
| Controle original quebrado ou perdido | ✅ | Só a primeira autorização exige alguém confirmar na TV |
| Sem internet, mas com o roteador ligado | ✅ | Os comandos não saem da rede. Só os apps de streaming param |
| Vários celulares ao mesmo tempo | ✅ | Todos recebem o mesmo estado ao vivo |
| O roteador trocou o IP da TV | ✅ | Toque em **Procurar TVs na rede** e a mesma TV é reconhecida |
| TV desligada | ⚠️ | Depende de a TV aceitar ser ligada pela rede |
| Celular no 4G ou 5G | ❌ | Ele precisa estar na rede de casa |
| Wi-Fi de visitantes ou de hotel | ❌ | Essas redes costumam impedir um aparelho de enxergar o outro |
| PC desligado ou suspenso | ❌ | É ele quem fala com a TV |
| TV de outra marca, ou Samsung antiga sem Tizen | ❌ | O protocolo é outro |

> [!TIP]
> A autorização aparece na tela da TV. Se o controle quebrou, tente confirmar com o botão físico da TV, com um mouse USB ou com o app SmartThings.

## Como usar

### 1. Baixe e abra

**Jeito mais simples, no Windows**

1. Instale o [Node.js](https://nodejs.org).
2. Nesta página, clique em **Code** e depois em **Download ZIP**. Extraia a pasta.
3. Dê dois cliques em `iniciar.bat`.

Na primeira vez ele baixa as duas bibliotecas que usa. Se o Windows perguntar sobre o firewall, permita, senão o celular não consegue abrir a página.

**Pelo terminal**

```bash
git clone https://github.com/kaeve1/MyRemoteControl.git
cd MyRemoteControl
npm install
npm start
```

### 2. Conecte

Deixe a TV **ligada** e siga os três passos:

<p align="center">
<img src="docs/primeiro-uso.png" alt="Passo 1: ler o QR code. Passo 2: escolher Permitir na TV. Passo 3: usar o controle">
<br>
<sub>A janela da TV é uma ilustração. O texto muda conforme o modelo.</sub>
</p>

No controle, toque em **Parear agora**. A TV pergunta se o **ControleCasa** pode se conectar, e você tem um minuto para escolher **Permitir**. Isso só acontece uma vez.

### 3. Deixe à mão

Toque no botão **Instalar app**, ao lado do botão de ligar:

| Aparelho | O que fazer | Como abre |
|---|---|---|
| **PC** | Confirme no navegador | Em janela própria, com o nome **MyRemote** |
| **iPhone e iPad** | **Compartilhar** e depois **Adicionar à Tela de Início** | Como app, sem barra de endereço |
| **Android** | Toque em **Instalar** na página que abrir e permita o acesso à rede local | Como app, sem barra de endereço |

O app é o controle, e o programa do PC continua fazendo a conversa com a TV. Deixe-o aberto.

> [!NOTE]
> A instalação foi testada no Chrome e no Edge do PC, até o pedido de confirmação. O caminho do Android foi simulado no Chrome do PC, e o do iPhone segue a documentação da Apple. Nenhum dos dois foi testado em um aparelho ainda.

<p align="center">
<img src="docs/instalar.png" alt="O QR code aberto no PC, os botões de instalar e de QR code ao lado do botão de ligar, os passos para instalar no iPhone e o botão Instalar no Android">
</p>

- **Para ver o QR code de novo:** no PC, clique no botão de QR code, ao lado do botão de ligar.
- **Para abrir com dois cliques:** clique com o botão direito em `iniciar.bat` e crie um atalho na área de trabalho.
- **Para desligar o controle:** feche a janela preta **MyRemote**, que fica minimizada na barra de tarefas.

### Atalhos de teclado no PC

| Tecla | Ação | Tecla | Ação |
|---|---|---|---|
| <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> | Navegar | <kbd>+</kbd> <kbd>−</kbd> | Volume |
| <kbd>Enter</kbd> | OK | <kbd>M</kbd> | Mudo |
| <kbd>Esc</kbd> | Voltar | <kbd>Espaço</kbd> | Play ou pause |

## Como funciona

### O mapa da conexão

<p align="center">
<img src="docs/mapa.png" alt="Celular, tablet e navegador falam com o PC por HTTP. O PC fala com a TV por WebSocket, HTTP e Wake-on-LAN, tudo dentro da rede de casa">
</p>

São três partes, e o PC fica no meio:

- **A página** mostra os botões e avisa o PC quando você toca em um.
- **O PC** guarda a autorização, confere cada pedido e traduz para a língua da TV.
- **A TV** recebe o comando como se ele viesse do controle original.

**Por que precisa do PC?** Uma página comum não consegue falar direto com a TV. A TV usa um certificado próprio, que o navegador recusa, e ligar a TV exige um tipo de pacote de rede que navegadores não enviam.

### A abertura

<p align="center">
<img src="docs/entrada.webp" width="82%" alt="O celular manda o sinal, a TV acende, a câmera entra na tela dela e a marca MyRemote aparece">
</p>

Ela dura uns 5 segundos e aparece quando o app é aberto do zero. Um toque pula. Enquanto ela passa, o controle já está se conectando. Quem pede menos movimento no sistema não vê a animação.

### O caminho de um toque

<p align="center">
<img src="docs/toque.png" alt="Você toca em Volume mais, o PC confere, traduz para KEY_VOLUP e a TV aumenta o volume">
</p>

### A primeira conexão

```mermaid
sequenceDiagram
    autonumber
    participant C as Celular
    participant P as PC
    participant T as TV

    P->>P: Procura TVs Samsung na rede
    P->>T: Quem é você? (HTTP 8001)
    T-->>P: Nome, modelo e endereço
    C->>P: Abre a página pelo QR code
    P-->>C: TV encontrada
    C->>P: Parear agora
    P->>T: Abre a conexão segura (8002)
    T->>T: Mostra "Permitir?" na tela
    T-->>P: Permitido, com uma chave de acesso
    P->>P: Guarda a chave em config.json
    P-->>C: Conectada
```

Nas próximas vezes, o PC apresenta a chave guardada e a TV não pergunta de novo.

### Ligar a TV

Uma TV desligada pode sair da rede e não ouvir comandos. Por isso o PC manda antes um **Wake-on-LAN**, um pacote que pede para a TV acordar.

```mermaid
flowchart TD
    A([Botão de energia]) --> B{A TV está ligada?}
    B -- Sim --> C([Envia KEY_POWER<br>e a TV desliga])
    B -- Não --> D[Envia Wake-on-LAN<br>até 4 vezes]
    D --> E{A TV respondeu?}
    E -- Ligou --> F([Pronto])
    E -- Em espera --> G([Envia KEY_POWER<br>e a TV liga])
    E -- Não --> H([Avisa para ligar<br>pelo botão da TV])
```

Para ter mais chance de funcionar, ative na TV a opção de ligar pelo celular, chamada **Power On with Mobile** nos menus em inglês. Ela costuma ficar nas configurações avançadas de rede. Em alguns modelos, isso só funciona com a TV no cabo de rede.

### Sempre em dia

Cada tela aberta recebe o estado da TV na hora em que ele muda. Se um celular desliga a TV, os outros mostram.

```mermaid
stateDiagram-v2
    [*] --> SemTV
    SemTV: Sem TV
    Parear: Pronta para conectar
    Autorize: Esperando o Permitir
    SemTV --> Parear: TV encontrada
    Parear --> Autorize: Parear agora
    Autorize --> Conectada: Permitir
    Autorize --> Negada: Negar
    Negada --> Autorize: Tentar de novo
    Conectada --> Desligada: TV em espera ou sem resposta
    Desligada --> Conectada: TV ligada
```

O PC confere a TV a cada 4 segundos, e só enquanto alguém está com o controle aberto.

### O app instalado

O app é a mesma página, aberta pelo ícone.

| Situação | O que acontece |
|---|---|
| Programa do PC aberto | Funciona normalmente |
| Programa do PC fechado | O app abre e avisa que está sem conexão com o servidor |
| Programa reaberto | Reconecta sozinho em alguns segundos |

O app abre com o programa fechado porque o aparelho guarda uma cópia da página. No PC e no Android, quem guarda é o `sw.js`, que só funciona em endereços seguros, como `localhost` e HTTPS. No iPhone e no iPad, que abrem pelo endereço `http://` da rede, é o cache do navegador. A cópia se atualiza quando o app volta a falar com o PC.

> [!NOTE]
> No iPhone, a abertura com o programa fechado ainda não foi testada em um aparelho. É preciso abrir o app uma vez com o programa ligado, para ele guardar a página.

**Por que o Android abre outra página**

O Chrome do Android só instala um site com um toque se ele usar HTTPS, e o PC entrega a página em HTTP. Por isso o botão leva para uma cópia do controle no GitHub Pages, em `kaeve1.github.io/MyRemoteControl`.

```mermaid
flowchart LR
    A["Controle aberto<br>pelo QR code"] -->|"Instalar app"| B["Página HTTPS<br>no GitHub"]
    B -->|"Instalar"| C["App no Android"]
    C -->|"comandos pelo Wi-Fi"| D["PC"]
    D --> E["TV"]
```

- O GitHub só entrega a tela. Os comandos vão do celular para o PC pela sua rede.
- O endereço do PC vai no link depois do `#`, uma parte que o navegador não envia ao site. Ele fica guardado só no celular.
- O programa do PC aceita comandos dessa página e recusa os de outros sites.
- É preciso ter o Chrome 142 ou mais novo. Se o celular abrir o controle em outro navegador, o botão passa para o Chrome.
- Se você publicar a sua própria cópia, troque o endereço em `PAGINA`, no `index.html` e no `server.mjs`.

### Por dentro

| Arquivo | Papel |
|---|---|
| `server.mjs` | Servidor: fala com a TV e entrega a página |
| `index.html` | O controle inteiro: desenho, telas e lógica |
| `qr.html` | A janela com o QR code |
| `entrada-alta.mp4` e `entrada-larga.mp4` | A animação de abertura, para tela em pé e deitada |
| `manifest.json` e `sw.js` | Deixam o controle ser instalado como app |
| `iniciar.bat` | Abre tudo com dois cliques no Windows |
| `teste.mjs` | Testes com uma TV simulada |
| `config.json` | Criado no primeiro uso, com a TV, a chave e seus apps. Não vai para o Git |

Só há duas dependências: [`ws`](https://github.com/websockets/ws), para a conexão com a TV, e [`uqr`](https://github.com/unjs/uqr), para o QR code.

<details>
<summary><b>API local</b></summary>
<br>

A página usa `POST /api/<ação>` com corpo em JSON. O estado chega por `GET /api/eventos` (Server-Sent Events), e `GET /qr.svg` devolve o QR code com o endereço do PC na rede.

| Ação | Corpo | O que faz |
|---|---|---|
| `tecla` | `{ "tecla": "HOME" }` | Aperta uma tecla. `POWER` liga ou desliga |
| `texto` | `{ "texto": "filme", "primeiro": true }` | Escreve no campo aberto na TV |
| `concluir` | `{}` | Termina a digitação |
| `mover` | `{ "x": 12, "y": -4 }` | Move o ponteiro |
| `clicar` | `{}` | Clica com o ponteiro |
| `app` | `{ "id": "111299001912" }` | Abre um app |
| `instalados` | `{}` | Lista os apps da TV |
| `atalhos` | `{ "apps": [{ "id": "…", "nome": "…" }] }` | Salva os atalhos |
| `procurar` | `{}` | Procura TVs na rede |
| `tv` | `{ "ip": "192.168.0.10" }` | Escolhe a TV |
| `conectar` | `{}` | Conecta e pede autorização |

Exemplo:

```bash
curl -X POST http://localhost:2027/api/tecla \
  -H "Content-Type: application/json" \
  -d '{"tecla":"VOLUP"}'
```

</details>

<details>
<summary><b>Opções</b></summary>
<br>

| Variável | Padrão | Para que serve |
|---|---|---|
| `PORTA` | `2027` | Porta da página |
| `CONFIG` | `config.json` | Onde guardar a TV, a chave e os apps |

No PowerShell: `$env:PORTA = 8080; npm start`

</details>

<details>
<summary><b>Testes</b></summary>
<br>

```bash
npm test
```

O teste cria uma TV simulada no próprio PC e não encosta na sua. Ele precisa do `openssl`, que vem com o [Git para Windows](https://git-scm.com).

</details>

## Segurança

- **Fica em casa.** Os comandos vão do PC para a TV, e nenhum dado passa por servidor de fora.
- **A chave da TV não sai do PC.** Ela fica em `config.json`, não é enviada para a página e está fora do Git. Não compartilhe esse arquivo.
- **Outros sites não conseguem usar o controle.** O servidor recusa pedidos que venham de endereços desconhecidos ou em formato inesperado.
- **Só entra o que é conhecido.** Teclas, apps e endereços são conferidos antes de seguir para a TV.

> [!WARNING]
> Não há senha: quem estiver na sua rede e souber o endereço consegue controlar a TV. Use em uma rede de confiança e não abra a porta 2027 no roteador.

## Problemas comuns

<details>
<summary><b>O celular não abre a página</b></summary>
<br>

- Confira se ele está no mesmo Wi-Fi do PC, e não na rede de visitantes ou no 4G.
- Permita o Node.js no firewall do Windows.
- Veja se a janela **MyRemote** continua aberta no PC.

</details>

<details>
<summary><b>A pergunta "Permitir" não aparece na TV</b></summary>
<br>

- A TV precisa estar ligada, com a imagem na tela.
- Se você já negou antes, procure nas configurações da TV a lista de dispositivos externos conectados e libere o **ControleCasa**.

</details>

<details>
<summary><b>Ele não encontra a TV</b></summary>
<br>

Toque no nome no alto da tela e digite o IP da TV. Ele aparece nas configurações de rede da TV, em Status da Rede.

</details>

<details>
<summary><b>O texto não aparece na TV</b></summary>
<br>

Abra antes um campo de busca na TV. Alguns apps usam um teclado próprio e não aceitam texto de fora. Nesses, use as setas.

</details>

<details>
<summary><b>Um app não está na lista</b></summary>
<br>

Toque em **+** e depois em **Usar um ID** para adicionar o app pelo número dele.

</details>

<details>
<summary><b>O botão Instalar app não aparece</b></summary>
<br>

- Se o controle já foi instalado, o botão some.
- No PC, use o Chrome ou o Edge e abra por `http://localhost:2027`. Pelo endereço da rede, o navegador não oferece a instalação.

</details>

<details>
<summary><b>O app diz "Sem conexão com o servidor"</b></summary>
<br>

Abra o MyRemote no PC e confira se o celular está no mesmo Wi-Fi. O app é só a tela, e quem fala com a TV é o programa do PC.

No Android, veja também se o Chrome tem permissão para acessar a rede local, nas configurações do site.

</details>

<details>
<summary><b>Atualizei os arquivos e algo não funciona</b></summary>
<br>

Abra de novo pelo `iniciar.bat` ou pelo atalho. Ele fecha o programa antigo e coloca o novo no lugar.

Se nada mudar, a versão que está aberta é anterior a esse recurso. Feche a janela preta **MyRemote**, que fica minimizada na barra de tarefas, e abra de novo.

</details>

<details>
<summary><b>O endereço mudou e o atalho do celular parou</b></summary>
<br>

O roteador pode trocar o IP do PC de vez em quando. Clique no botão de QR code no PC e leia o código de novo.

- **Android:** toque em **Instalar app**. O app já instalado passa a usar o endereço novo.
- **iPhone e iPad:** refaça o ícone.

Para não acontecer mais, reserve um IP fixo para o PC no roteador.

</details>

## Créditos

Ícones das marcas: [Simple Icons](https://simpleicons.org).

Projeto independente, sem ligação com a Samsung. Samsung, Tizen, Netflix, YouTube, Prime Video, Spotify e as demais marcas pertencem aos seus donos.
