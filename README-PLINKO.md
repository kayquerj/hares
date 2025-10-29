# Plinko Brasil

Um jogo web de Plinko com tema brasileiro, desenvolvido em React + TypeScript + Tailwind CSS + Framer Motion, integrado a um backend via API REST.

## Tecnologias

- **React** com **TypeScript** (Vite)
- **TailwindCSS** para estilização
- **Framer Motion** para animações
- **Axios** para requisições HTTP
- **Montserrat** (Google Fonts) como fonte principal

## Configuração

### Instalação

```bash
npm install
```

### Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
VITE_API_URL=https://seu-backend.com
VITE_API_KEY=SUA_API_KEY_AQUI
VITE_OPERATOR_ID=SEU_OPERATOR_ID_AQUI
```

Veja o arquivo `.env.example` para referência.

### Desenvolvimento

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Preview

```bash
npm run preview
```

## Estrutura do Projeto

```
src/
├── games/
│   └── plinko/
│       ├── index.tsx              # Componente principal do jogo
│       ├── api/
│       │   └── plinkoApi.ts       # Cliente API (Axios)
│       └── components/
│           ├── Ball.tsx            # Componente da bolinha com física
│           ├── Controls.tsx        # Controles do jogo
│           ├── PlinkoBoard.tsx     # Pirâmide de pinos e slots
│           └── ResultDisplay.tsx   # Histórico e estatísticas
├── types/
│   └── plinko.ts                  # Tipos TypeScript
└── utils/
    └── soundManager.ts            # Gerenciador de sons

public/
└── sounds/
    ├── ping.mp3                   # Som ao colidir com pino
    └── cash.mp3                   # Som ao ganhar
```

## Funcionalidades

### Configurações do Jogo

- **Linhas**: 12 a 16 (ajusta a altura da pirâmide)
- **Valor da aposta**: R$ 1 a R$ 1000
- **Quantidade de bolinhas**: 1 a 10 por rodada
- **Nível de risco**: Low, Medium, High

### Níveis de Risco e Multiplicadores

#### Low Risk
`[0.5, 0.7, 0.9, 1.0, 1.1, 1.3, 1.5, 2.0]`

#### Medium Risk
`[0.2, 0.5, 1.0, 1.5, 2.0, 3.0, 5.0, 10.0]`

#### High Risk
`[0.1, 0.3, 0.7, 1.0, 2.0, 5.0, 10.0, 20.0, 33.0, 100.0]`

Os multiplicadores são ajustados dinamicamente conforme o número de linhas selecionadas.

### Física das Bolinhas

- Cada bolinha cai pela pirâmide tomando decisões aleatórias em cada pino (~50% para cada lado)
- Leve viés gravitacional para manter a bolinha dentro da pirâmide
- Seed determinístico opcional para "provably fair"
- Animação suave com Framer Motion

### Integração com Backend

#### Endpoints da API

1. **POST /session/start**
   - Cria/valida uma sessão de jogo
   - Payload: `{ player_id, game_id, operator_id }`
   - Resposta: `{ session_id, ... }`

2. **POST /bet**
   - Registra uma aposta antes de jogar
   - Payload: `{ session_id, amount, risk, game_id, operator_id }`
   - Resposta: `{ success, bet_id?, message? }`

3. **POST /win**
   - Envia o resultado da rodada (ganhos totais)
   - Payload: `{ session_id, win_amount, multiplier, game_id, operator_id }`
   - Resposta: `{ success, message? }`

#### Fluxo da Jogada

1. Ao carregar a página ou primeiro jogo: criar sessão via `/session/start`
2. Ao clicar "Jogar": registrar aposta via `/bet`
3. Simulação das bolinhas (física + animação)
4. Ao final: enviar ganhos totais via `/win`

### UI e UX

- **Cores do Brasil**: Verde (#35A357), Azul (#00BFFF), Amarelo (#FFD700)
- **Histórico**: Últimas 10 jogadas (in-memory + localStorage opcional)
- **Estatísticas**: Total apostado, total ganho, lucro/prejuízo
- **Sons**: Toggle on/off (ping ao colidir, cash ao ganhar)
- **Responsivo**: Desktop prioritário, mobile com scroll horizontal

### Slots Coloridos

- **Amarelo**: Multiplicador >= 10x
- **Azul**: Multiplicador >= 2x
- **Verde**: Multiplicador >= 1x
- **Vermelho**: Multiplicador < 1x

## Personalização

### Adicionar Sons

Coloque arquivos `.mp3` em `public/sounds/`:
- `ping.mp3`: Som ao tocar um pino
- `cash.mp3`: Som ao ganhar

### Ajustar Multiplicadores

Edite `multiplierTables` em `src/games/plinko/index.tsx`.

### Mudar Cores

Edite `tailwind.config.js` e `src/index.css` para personalizar o tema.

## Observações

- O jogo respeita `prefers-reduced-motion` para acessibilidade
- Gerenciamento de sessão via `localStorage` para persistência
- Tratamento de erros de API com feedback ao usuário
- Validação de inputs antes de registrar a aposta

## Provably Fair (Opcional)

A estrutura suporta seeds determinísticos para verificação:
- `server_seed` + `client_seed` + `nonce` (fornecidos pelo backend)
- Hash pré-jogo e verificação pós-jogo da trajetória

Implementação completa depende do backend fornecer os seeds.

## Licença

Este projeto é um exemplo de implementação de jogo Plinko para fins educacionais e demonstrativos.
