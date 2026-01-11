// ============================================
// CONFIGURAÇÕES DO JOGO
// Edite aqui para mudar símbolos e imagens
// ============================================

const CONFIG = {
  // SÍMBOLOS - Substitua 'emoji' por 'imagem' para usar imagens próprias
  simbolos: {
    1: { 
      nome: 'Abstergo', 
      emoji: '⚠️',  // Use emoji OU
      // imagem: './images/abstergo.png',  // Descomente para usar imagem
      cor: 'text-red-600' 
    },
    2: { 
      nome: 'Ativa', 
      emoji: '⚔️', 
      // imagem: './images/ativa.png',
      cor: 'text-orange-600' 
    },
    3: { 
      nome: 'Sutil', 
      emoji: '🎭', 
      // imagem: './images/sutil.png',
      cor: 'text-purple-600' 
    },
    4: { 
      nome: 'Astuta', 
      emoji: '🧠', 
      // imagem: './images/astuta.png',
      cor: 'text-blue-600' 
    },
    5: { 
      nome: 'Social', 
      emoji: '💬', 
      // imagem: './images/social.png',
      cor: 'text-green-600' 
    },
    6: { 
      nome: 'Credo', 
      emoji: '🦅', 
      // imagem: './images/credo.png',
      cor: 'text-yellow-600' 
    }
  },

  // NÍVEIS DE SINCRONIA
  sincroniaInfo: [
    { nivel: 1, porcentagem: '25%' },
    { nivel: 2, porcentagem: '40%' },
    { nivel: 3, porcentagem: '55%' },
    { nivel: 4, porcentagem: '70%' },
    { nivel: 5, porcentagem: '85%' },
    { nivel: 6, porcentagem: '100%' }
  ],

  // VALORES INICIAIS
  personagemPadrao: {
    name: 'Assassino',
    sincronia: 3,
    dadosUsados: 0,
    abordagens: {
      ativa: { valor: 3, frustrada: false },
      sutil: { valor: 3, frustrada: false },
      astuta: { valor: 3, frustrada: false },
      social: { valor: 3, frustrada: false }
    }
  }
};

// Função auxiliar para renderizar símbolo (emoji ou imagem)
const renderSimbolo = (simbolo, tamanho = 'w-8 h-8') => {
  if (simbolo.imagem) {
    return `<img src="${simbolo.imagem}" alt="${simbolo.nome}" class="${tamanho} object-contain" />`;
  }
  return simbolo.emoji;
};