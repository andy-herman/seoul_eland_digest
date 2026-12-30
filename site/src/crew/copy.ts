import type { Locale } from "../lib/i18n";

export const entries = {
  en: {
    "night-market": {
      title: "Mokdong Night Market", tags: ["7 stalls", "90 seconds"],
      desc: "Run the halftime food stalls. Finish three orders at once before the fans head back to their seats.",
      rules: "Choose a ticket, then tap its snacks from left to right. Switch tickets whenever you like. A wrong snack or an expired order costs one heart.",
      tip: "The most urgent ticket is selected after each order. Meet the target with all five hearts for gold.",
      keys: "1–7 serve · Q / W / E pick a ticket",
    },
    "last-train": {
      title: "Last Train to Mokdong", tags: ["Track puzzle", "Starting XI"],
      desc: "Reroute the last train through eleven player stops. Every turn of the track counts.",
      rules: "Rotate a tile clockwise to join the rails. Connect the train to the flag through all 11 yellow stops. Both terminals are fixed.",
      tip: "Mint tracks carry the train. Plan the bends before spending turns. Finish at or below par for gold.",
      keys: "Arrow keys move · Space rotates",
    },
    "twelfth-frame": {
      title: "The 12th Frame", tags: ["Photography", "3 shots"],
      desc: "One camera, three exposures. Photograph the assist, the goal and the celebration, then keep your photo strip.",
      rules: "Start the play. Tap the moving player inside the focus brackets when the timing marker enters the mint zone. One chance per scene.",
      tip: "Frame the center and time the moment. All three photos must score. Earn 240 out of 300 points for gold.",
      keys: "Arrow keys move the lens · Space shoots",
    },
    "scarf-relay": {
      title: "Scarf Relay", tags: ["Logic", "One path"],
      desc: "Weave a scarf through the whole stand, visiting players in shirt-number order without crossing the fabric.",
      rules: "Start at the lowest shirt number. Drag or tap one seat at a time, up, down or sideways. Cover every seat once. Save the highest number for last.",
      tip: "Follow the highlighted numbers in order. Backtrack along the scarf or use Undo. Three or fewer steps back earns gold.",
      keys: "Arrows extend the scarf · Backspace undoes",
    },
  },
  pt: {
    "night-market": {
      title: "Feira Noturna de Mokdong", tags: ["7 barracas", "90 segundos"],
      desc: "Assuma as barracas no intervalo e atenda três pedidos de uma vez antes de a torcida voltar para a arquibancada.",
      rules: "Escolha um pedido e toque nos lanches da esquerda para a direita. Pode trocar de pedido à vontade. Um erro ou pedido vencido custa um coração.",
      tip: "Ao entregar, você passa para o pedido mais urgente. Cumpra a meta com os cinco corações para ganhar ouro.",
      keys: "1–7 servem · Q / W / E escolhem o pedido",
    },
    "last-train": {
      title: "Último Trem para Mokdong", tags: ["Trilhos", "11 titulares"],
      desc: "Desvie o último trem para buscar os onze titulares. Cada giro dos trilhos conta.",
      rules: "Toque para girar os trilhos no sentido horário. Ligue o trem à bandeira passando pelas 11 paradas amarelas. Os terminais são fixos.",
      tip: "O trem segue os trilhos verdes. Planeje as curvas. Termine dentro da meta de giros para ganhar ouro.",
      keys: "Setas movem · Espaço gira",
    },
    "twelfth-frame": {
      title: "O 12º Clique", tags: ["Fotografia", "3 fotos"],
      desc: "Registre a assistência, o gol e a comemoração em três fotos e guarde a tirinha da partida.",
      rules: "Inicie a jogada. Toque no jogador em movimento dentro da mira quando o marcador entrar na faixa verde. Só vale um clique por cena.",
      tip: "Acerte o centro e o momento. É preciso pontuar nas três fotos. Faça 240 de 300 pontos para ganhar ouro.",
      keys: "Setas movem a lente · Espaço fotografa",
    },
    "scarf-relay": {
      title: "Passe o Cachecol", tags: ["Lógica", "Um caminho"],
      desc: "Passe o cachecol por toda a arquibancada seguindo os números das camisas sem cruzar o caminho.",
      rules: "Comece pelo menor número. Arraste ou toque no assento ao lado, acima ou abaixo. Passe por todos uma vez e deixe o maior número por último.",
      tip: "Siga os números em ordem. Volte pelo cachecol ou toque em Desfazer. Recue no máximo três vezes para ganhar ouro.",
      keys: "Setas estendem · Backspace desfaz",
    },
  },
  ko: {
    "night-market": {
      title: "목동 야시장", tags: ["포장마차 7곳", "90초"],
      desc: "하프타임에 야시장을 열어 팬들이 관중석으로 돌아가기 전에 밀려드는 주문을 처리하세요.",
      rules: "주문서를 고르고 왼쪽부터 순서대로 간식을 누르세요. 다른 주문서로 바꿔도 됩니다. 잘못 누르거나 시간이 지나면 하트가 하나 줄어듭니다.",
      tip: "주문 완료 후 남은 시간이 가장 짧은 주문이 선택됩니다. 하트 5개를 모두 지키고 목표를 달성하면 금메달입니다.",
      keys: "1~7 간식 선택 · Q / W / E 주문 선택",
    },
    "last-train": {
      title: "목동행 막차", tags: ["철도 퍼즐", "선발 11명"],
      desc: "선발 11명이 기다리는 역을 모두 지나도록 막차의 선로를 연결하세요. 회전 횟수는 제한됩니다.",
      rules: "칸을 누르면 선로가 시계 방향으로 돌아갑니다. 노란 역 11곳을 거쳐 열차를 깃발까지 연결하세요. 출발역과 도착역은 고정입니다.",
      tip: "민트색은 열차와 연결된 선로입니다. 곡선을 먼저 살펴보세요. 목표 회전 수 이내로 완성하면 금메달입니다.",
      keys: "방향키 이동 · 스페이스바 회전",
    },
    "twelfth-frame": {
      title: "열두 번째 프레임", tags: ["사진 촬영", "기회 3번"],
      desc: "도움과 골, 세리머니를 한 컷씩 찍어 나만의 경기 사진을 간직하세요.",
      rules: "시작 후 표시가 민트색 구간에 들어올 때 초점 안에 있는 선수를 누르세요. 장면마다 촬영 기회는 한 번입니다.",
      tip: "정확한 순간에 화면 속 선수의 중심을 노리세요. 세 장 모두 점수를 얻어야 합니다. 300점 만점에 240점 이상이면 금메달입니다.",
      keys: "방향키 초점 이동 · 스페이스바 촬영",
    },
    "scarf-relay": {
      title: "머플러 릴레이", tags: ["논리 퍼즐", "한 줄 잇기"],
      desc: "등번호 순서대로 선수를 지나며 관중석을 머플러 한 줄로 이으세요. 줄이 겹치면 안 됩니다.",
      rules: "가장 낮은 등번호부터 시작해 상하좌우로 한 칸씩 누르거나 드래그하세요. 모든 좌석을 한 번씩 지나 가장 높은 등번호에서 끝내세요.",
      tip: "표시된 등번호를 순서대로 이으세요. 직전 칸을 누르거나 되돌리기를 쓰세요. 세 번 이하로 되돌리면 금메달입니다.",
      keys: "방향키로 잇기 · 백스페이스로 되돌리기",
    },
  },
};

const labels = {
  en: {
    normal: "League", hard: "Extra time", level: "Stage", timer: "Time", score: "Score", orders: "Orders",
    turns: "Turns left", riders: "On board", par: "Par", next: "Next", seats: "Seats", undo: "Undo",
    scene: ["Assist", "Goal", "Celebration"], start: "Start", advance: "Next stage",
    closed: "Time’s up", sold: "Sold out!", train: "All aboard!", scarf: "Stand complete!", photo: "Front page!",
    out: "Out of turns", missed: "Missed the moment", lives: "Out of hearts", rewind: "Backsteps",
    gold: "Gold", silver: "Silver", bronze: "Bronze", prize: "Sticker earned",
    save: "Save photo strip", pick: "Select a stage", album: "Matchday Crew",
    prompt: ["Serve the highlighted ticket", "Rotate the tracks to pick up all 11", "Tap the player in the mint zone", "Visit every seat once"],
    dishes: ["Bungeoppang", "Tteokbokki", "Gimbap", "Hotteok", "Corn dog", "Strawberry milk", "Eomuk"],
  },
  pt: {
    normal: "Liga", hard: "Prorrogação", level: "Fase", timer: "Tempo", score: "Pontos", orders: "Pedidos",
    turns: "Giros", riders: "A bordo", par: "Meta", next: "Próximo", seats: "Assentos", undo: "Desfazer",
    scene: ["Assistência", "Gol", "Comemoração"], start: "Começar", advance: "Avançar",
    closed: "Tempo esgotado", sold: "Tudo vendido!", train: "Todos a bordo!", scarf: "Arquibancada completa!", photo: "Capa do jornal!",
    out: "Sem giros", missed: "Perdeu o lance", lives: "Sem corações", rewind: "Recuos",
    gold: "Ouro", silver: "Prata", bronze: "Bronze", prize: "Figurinha ganha",
    save: "Salvar tirinha", pick: "Escolha a fase", album: "Turma de jogo",
    prompt: ["Sirva o pedido destacado", "Gire os trilhos e busque os 11", "Clique no jogador na faixa verde", "Passe por todos os assentos"],
    dishes: ["Bungeoppang", "Tteokbokki", "Gimbap", "Hotteok", "Corn dog", "Leite de morango", "Eomuk"],
  },
  ko: {
    normal: "리그", hard: "연장전", level: "스테이지", timer: "시간", score: "점수", orders: "주문",
    turns: "남은 회전", riders: "탑승", par: "목표", next: "다음", seats: "좌석", undo: "되돌리기",
    scene: ["도움", "골", "세리머니"], start: "시작", advance: "다음 단계",
    closed: "시간 종료", sold: "완판!", train: "전원 탑승!", scarf: "관중석 완성!", photo: "1면 사진 선정!",
    out: "회전 횟수 소진", missed: "아쉬운 순간", lives: "하트 소진", rewind: "되돌린 횟수",
    gold: "금메달", silver: "은메달", bronze: "동메달", prize: "스티커 획득",
    save: "사진 저장", pick: "스테이지 선택", album: "매치데이 크루",
    prompt: ["선택한 주문부터 처리하세요", "선로를 돌려 11명을 모두 태우세요", "민트색 구간에서 선수를 누르세요", "모든 좌석을 한 번씩 지나세요"],
    dishes: ["붕어빵", "떡볶이", "김밥", "호떡", "핫도그", "딸기우유", "어묵"],
  },
};

export const words = (locale: Locale) => labels[locale === "ja" ? "en" : locale];
