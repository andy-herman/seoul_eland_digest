import type { Locale } from "../lib/i18n";
import { entries } from "../crew/copy";
import { games as crewGames } from "../crew/rounds";

const originals = ["bank-shot", "squad-drop"] as const;
export type Game = typeof originals[number];
export const games = [...crewGames, ...originals];

export const catalog = {
  en: {
    ...entries.en,
    "bank-shot": {
      title: "Bank Shot FC",
      desc: "Bounce a pass through every teammate, then beat the keeper. Can you earn all 36 stars?",
      tags: ["Trick shots", "12 pitches"],
      aim: "Aim anywhere on the pitch. Release to kick.",
      rules: "Light up every teammate to open the goal. Use the rails and red bumpers. Lit players stay lit between kicks.",
      tip: "Score in one or two kicks for three stars. You have four kicks per pitch.",
    },
    "squad-drop": {
      title: "Squad Drop",
      desc: "Drop player stickers in pairs and set off a chain reaction. Can you reach Park Jae-yong’s No. 16?",
      tags: ["Daily puzzle", "Chain combos"],
      aim: "Slide to aim. Release to drop a sticker.",
      rules: "Match two of the same player to move up the lineup. Reach No. 16 before the pile crosses the red line.",
      tip: "After six merges, use Clear to remove every copy of the smallest sticker on the pitch.",
    },
  },
  pt: {
    ...entries.pt,
    "bank-shot": {
      title: "Tabela FC",
      desc: "Faça a bola passar por todos os companheiros e vença o goleiro. Consegue as 36 estrelas?",
      tags: ["Tabelas", "12 campos"],
      aim: "Mire no campo e solte para chutar.",
      rules: "Acerte todos os companheiros para liberar o gol. Use as tabelas laterais e os discos vermelhos. Os jogadores continuam acesos entre chutes.",
      tip: "Marque em um ou dois chutes para ganhar três estrelas. São quatro chutes por campo.",
    },
    "squad-drop": {
      title: "Dupla de Craques",
      desc: "Junte figurinhas iguais e faça combinações em série. Consegue chegar ao camisa 16, Park Jae-yong?",
      tags: ["Desafio diário", "Combinações"],
      aim: "Deslize para mirar. Solte a figurinha.",
      rules: "Junte duas figurinhas iguais para avançar na escalação. Chegue ao camisa 16 antes que a pilha passe da linha vermelha.",
      tip: "Após seis combinações, use Limpar para tirar de campo todas as cópias da menor figurinha.",
    },
  },
  ko: {
    ...entries.ko,
    "bank-shot": {
      title: "뱅크샷 FC",
      desc: "동료 전원에게 공을 연결한 뒤 골키퍼를 제치세요. 별 36개를 모두 모을 수 있을까요?",
      tags: ["트릭 슈팅", "12개 코스"],
      aim: "그라운드에서 방향을 잡고 손을 떼면 슈팅!",
      rules: "동료를 모두 맞히면 골문이 열립니다. 벽과 빨간 범퍼를 이용하세요. 한 번 불이 켜진 선수는 다시 맞히지 않아도 됩니다.",
      tip: "두 번 안에 골을 넣으면 별 3개를 받습니다. 코스마다 슈팅 기회는 4번입니다.",
    },
    "squad-drop": {
      title: "스쿼드 드롭",
      desc: "같은 선수 스티커를 합쳐 연속 콤보에 도전하세요. 등번호 16번 박재용까지 갈 수 있을까요?",
      tags: ["오늘의 퍼즐", "연속 콤보"],
      aim: "좌우로 움직이다가 손을 떼면 스티커가 떨어집니다.",
      rules: "같은 선수 둘을 합치면 다음 선수가 나옵니다. 스티커가 빨간 선을 넘기 전에 16번 박재용을 만드세요.",
      tip: "스티커를 6번 합친 뒤 정리 버튼을 누르면 가장 작은 스티커가 모두 사라집니다.",
    },
  },
};

const labels = {
  en: {
    arcade: "Mokdong Arcade", restart: "Restart", resume: "Resume", pause: "Pause", paused: "Time out",
    again: "Play again", retry: "Retry", next: "Next pitch", pitch: "Pitch",
    kicks: "Kicks", team: "Passes", stars: "Stars", goal: "Goal!", miss: "Out of kicks", cup: "Squad complete!",
    full: "Full time", score: "Score", best: "Best", upNext: "Next", levels: "Pick a pitch", order: "Merge order",
    pass: "Hit every teammate to open the goal.", ready: "Goal open!", clear: "Clear", combo: "Combo", overflow: "Watch the line!",
    daily: "Daily lineup", reset: "Same drops for everyone. New sequence at midnight in Seoul.",
    keys: "Keyboard: focus the pitch, aim with ← → and press Space. P pauses.", help: "How to play",
    error: "The stickers couldn’t load. Refresh to try again.", loading: "Warming up…", finished: "Final goal!",
    confirm: "Restart this game?", notSaved: "Progress can’t be saved in this browser.",
  },
  pt: {
    arcade: "Fliperama de Mokdong", restart: "Reiniciar", resume: "Continuar", pause: "Pausar", paused: "Intervalo",
    again: "Jogar de novo", retry: "Repetir", next: "Próximo campo", pitch: "Campo",
    kicks: "Chutes", team: "Passes", stars: "Estrelas", goal: "Gol!", miss: "Acabaram os chutes", cup: "Time completo!",
    full: "Fim de jogo", score: "Pontos", best: "Recorde", upNext: "Próxima", levels: "Escolha o campo", order: "Escalação",
    pass: "Acerte todos os companheiros para liberar o gol.", ready: "Gol liberado!", clear: "Limpar", combo: "Combo", overflow: "Cuidado com a linha!",
    daily: "Desafio diário", reset: "A sequência é igual para todos e muda à meia-noite em Seul.",
    keys: "Teclado: selecione o campo, mire com ← → e aperte Espaço. P pausa.", help: "Como jogar",
    error: "Erro ao carregar as figurinhas. Recarregue a página.", loading: "Aquecendo…", finished: "Gol na última fase!",
    confirm: "Reiniciar a partida?", notSaved: "Este navegador não permite salvar o progresso.",
  },
  ko: {
    arcade: "목동 아케이드", restart: "다시 시작", resume: "계속하기", pause: "일시 정지", paused: "잠시 쉬는 중",
    again: "다시 하기", retry: "재도전", next: "다음 코스", pitch: "코스",
    kicks: "남은 슛", team: "패스", stars: "별", goal: "골!", miss: "슈팅 기회 소진", cup: "선수단 완성!",
    full: "경기 종료", score: "점수", best: "최고 기록", upNext: "다음", levels: "코스 선택", order: "합성 순서",
    pass: "동료를 모두 맞히면 골문이 열립니다.", ready: "골문 열림!", clear: "정리", combo: "콤보", overflow: "빨간 선을 조심하세요!",
    daily: "오늘의 라인업", reset: "모두에게 같은 순서로 나옵니다. 한국 시간 자정에 순서가 바뀝니다.",
    keys: "키보드: 경기장을 선택하고 ← →로 조준한 뒤 스페이스바를 누르세요. P로 일시 정지합니다.", help: "게임 방법",
    error: "스티커를 불러오지 못했습니다. 새로고침해 주세요.", loading: "몸 푸는 중…", finished: "마지막 코스 완료!",
    confirm: "처음부터 다시 시작할까요?", notSaved: "이 브라우저에는 기록을 저장할 수 없습니다.",
  },
};

export function text(locale: Locale) {
  return labels[locale === "ja" ? "en" : locale];
}
