const { useState } = React;

const App = () => {
  const [character, setCharacter] = useState(CONFIG.personagemPadrao);
  const [resultado, setResultado] = useState(null);
  const [abordagemSelecionada, setAbordagemSelecionada] = useState('ativa');
  const [usarAumento, setUsarAumento] = useState(false);
  const [dadosExtras, setDadosExtras] = useState(0);
  const [credoValido, setCredoValido] = useState(false);

  const simbolos = CONFIG.simbolos;
  const sincroniaInfo = CONFIG.sincroniaInfo;

  // Componente para renderizar símbolo (emoji ou imagem)
  const Simbolo = ({ valor, className = "text-3xl" }) => {
    const simbolo = simbolos[valor];
    if (simbolo.imagem) {
      const size = className.includes('text-xl') ? 'w-6 h-6' : 
                   className.includes('text-2xl') ? 'w-8 h-8' : 
                   className.includes('text-4xl') ? 'w-12 h-12' : 'w-10 h-10';
      return <img src={simbolo.imagem} alt={simbolo.nome} className={`${size} object-contain`} />;
    }
    return <span className={className}>{simbolo.emoji}</span>;
  };

  const rolarDados = () => {
    const totalDados = 6 + dadosExtras;
    const rolagens = [];
    
    for (let i = 0; i < totalDados; i++) {
      rolagens.push(Math.floor(Math.random() * 6) + 1);
    }

    const abordagem = character.abordagens[abordagemSelecionada];
    const dificuldade = abordagem.valor + (usarAumento ? 1 : 0);
    const simboloAlvo = abordagem.valor;

    const contagem = {
      alvo: rolagens.filter(r => r === simboloAlvo).length,
      credo: rolagens.filter(r => r === 6).length,
      abstergo: rolagens.filter(r => r === 1).length
    };

    const credosContados = credoValido ? contagem.credo : 0;
    const sucessos = contagem.alvo + credosContados;
    const sucesso = sucessos >= dificuldade;

    let aumentosLivres = 0;
    if (sucesso) {
      const excessoSimbolos = sucessos - dificuldade;
      aumentosLivres = Math.floor(excessoSimbolos / 2);
    }

    let reves = null;
    if (!sucesso) {
      if (contagem.abstergo >= 3) {
        reves = 'maior';
      } else if (contagem.abstergo >= 1) {
        reves = 'normal';
      }
    }

    const resultadoBase = {
      rolagens,
      contagem,
      credosContados,
      sucessos,
      dificuldade,
      sucesso,
      aumentosLivres,
      reves,
      usouAumento: usarAumento,
      precisaEscolherFrustracao: false
    };

    setResultado(resultadoBase);

    if (!sucesso) {
      const novasAbordagens = { ...character.abordagens };
      if (!novasAbordagens[abordagemSelecionada].frustrada) {
        novasAbordagens[abordagemSelecionada].frustrada = true;
        setCharacter({ ...character, abordagens: novasAbordagens });
      } else {
        setResultado({
          ...resultadoBase,
          precisaEscolherFrustracao: true
        });
        return;
      }
    }

    if (dadosExtras > 0) {
      setCharacter(prev => ({
        ...prev,
        dadosUsados: prev.dadosUsados + dadosExtras
      }));
      setDadosExtras(0);
    }
  };

  const ajustarAbordagem = (abordagem, delta) => {
    const novoValor = character.abordagens[abordagem].valor + delta;
    if (novoValor >= 1 && novoValor <= 6) {
      setCharacter({
        ...character,
        abordagens: {
          ...character.abordagens,
          [abordagem]: { ...character.abordagens[abordagem], valor: novoValor }
        }
      });
    }
  };

  const limparFrustracoes = () => {
    const novasAbordagens = {};
    Object.keys(character.abordagens).forEach(key => {
      novasAbordagens[key] = { ...character.abordagens[key], frustrada: false };
    });
    setCharacter({ ...character, abordagens: novasAbordagens });
  };

  const limparDadosUsados = () => {
    setCharacter({ ...character, dadosUsados: 0 });
  };

  const marcarFrustracao = (abordagem) => {
    const novasAbordagens = { ...character.abordagens };
    novasAbordagens[abordagem].frustrada = true;
    setCharacter({ ...character, abordagens: novasAbordagens });
    setResultado({ ...resultado, precisaEscolherFrustracao: false });
  };

  const todasFrustradas = Object.values(character.abordagens).every(a => a.frustrada);
  const dadosDisponiveis = character.sincronia - character.dadosUsados;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-2 sm:p-4">
      <div className="max-w-4xl mx-auto space-y-3 sm:space-y-4 pb-4">
        
        {/* Header */}
        <div className="bg-slate-800 rounded-lg p-3 sm:p-4 border border-slate-700">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-2xl font-bold text-white mb-1 sm:mb-2 truncate">RPG de Abordagens</h1>
              <input
                type="text"
                value={character.name}
                onChange={(e) => setCharacter({ ...character, name: e.target.value })}
                className="bg-slate-700 text-white px-2 py-1 rounded border border-slate-600 w-full text-sm sm:text-base"
                placeholder="Nome do personagem"
              />
            </div>
            <span className="text-3xl sm:text-5xl">🎲</span>
          </div>
        </div>

        {/* Alerta Derrotado */}
        {todasFrustradas && (
          <div className="bg-red-900/50 border border-red-700 rounded-lg p-3 text-center">
            <span className="text-2xl sm:text-3xl mr-2">⚠️</span>
            <span className="text-red-200 font-bold text-base sm:text-lg">DERROTADO</span>
          </div>
        )}

        {/* Sincronia */}
        <div className="bg-slate-800 rounded-lg p-3 sm:p-4 border border-slate-700">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span className="text-xl sm:text-2xl">⚡</span>
              <span className="text-sm sm:text-base">Sincronia Nv.{character.sincronia} ({sincroniaInfo[character.sincronia - 1].porcentagem})</span>
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => setCharacter({ ...character, sincronia: Math.max(1, character.sincronia - 1) })}
                className="bg-slate-700 text-white px-4 py-2 rounded hover:bg-slate-600 active:bg-slate-500 text-lg font-bold"
              >
                -
              </button>
              <button
                onClick={() => setCharacter({ ...character, sincronia: Math.min(6, character.sincronia + 1) })}
                className="bg-slate-700 text-white px-4 py-2 rounded hover:bg-slate-600 active:bg-slate-500 text-lg font-bold"
              >
                +
              </button>
            </div>
          </div>
          <div className="text-gray-300 text-sm flex flex-col sm:flex-row sm:items-center gap-2">
            <span>Dados: {character.dadosUsados}/{character.sincronia}</span>
            <button
              onClick={limparDadosUsados}
              className="bg-cyan-700 text-white px-3 py-1.5 rounded hover:bg-cyan-600 active:bg-cyan-500 text-xs sm:text-sm w-full sm:w-auto"
            >
              🔄 Limpar Dados
            </button>
          </div>
        </div>

        {/* Abordagens */}
        <div className="bg-slate-800 rounded-lg p-3 sm:p-4 border border-slate-700">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-3">
            <h2 className="text-base sm:text-lg font-bold text-white">Abordagens</h2>
            <button
              onClick={limparFrustracoes}
              className="bg-green-700 text-white px-3 py-2 rounded hover:bg-green-600 active:bg-green-500 text-xs sm:text-sm w-full sm:w-auto"
            >
              🔄 Limpar Frustrações
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {Object.entries(character.abordagens).map(([key, abordagem]) => (
              <div
                key={key}
                className={`p-2 sm:p-3 rounded border-2 cursor-pointer transition-all active:scale-95 ${
                  abordagemSelecionada === key
                    ? 'bg-slate-700 border-yellow-500 shadow-lg shadow-yellow-500/20'
                    : 'bg-slate-900 border-slate-700'
                } ${abordagem.frustrada ? 'opacity-60' : ''}`}
                onClick={() => setAbordagemSelecionada(key)}
              >
                <div className="flex items-center justify-between mb-1 sm:mb-2">
                  <div className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0">
                    <Simbolo valor={abordagem.valor} className="text-xl sm:text-2xl" />
                    <span className="text-white font-bold capitalize text-xs sm:text-sm truncate">{key}</span>
                    {abordagem.frustrada && (
                      <span className="bg-red-900 text-red-200 px-1 py-0.5 rounded text-[10px] whitespace-nowrap">Frust.</span>
                    )}
                  </div>
                  <span className="text-white text-lg sm:text-xl font-bold ml-1">{abordagem.valor}</span>
                </div>
                <div className="flex gap-1 sm:gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      ajustarAbordagem(key, -1);
                    }}
                    className="bg-slate-700 text-white px-2 sm:px-3 py-1 rounded hover:bg-slate-600 active:bg-slate-500 flex-1 text-base sm:text-lg font-bold"
                  >
                    -
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      ajustarAbordagem(key, 1);
                    }}
                    className="bg-slate-700 text-white px-2 sm:px-3 py-1 rounded hover:bg-slate-600 active:bg-slate-500 flex-1 text-base sm:text-lg font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Configurações */}
        <div className="bg-slate-800 rounded-lg p-3 sm:p-4 border border-slate-700">
          <h2 className="text-base sm:text-lg font-bold text-white mb-3">Configurações</h2>
          
          <div className="space-y-3">
            <label className="flex items-center gap-3 text-white text-sm sm:text-base cursor-pointer p-2 bg-slate-900 rounded active:bg-slate-800">
              <input
                type="checkbox"
                checked={usarAumento}
                onChange={(e) => setUsarAumento(e.target.checked)}
                className="w-6 h-6 sm:w-5 sm:h-5"
              />
              <span>Usar Aumento (+1 dificuldade)</span>
            </label>

            <label className="flex items-center gap-3 text-white text-sm sm:text-base cursor-pointer p-2 bg-slate-900 rounded active:bg-slate-800">
              <input
                type="checkbox"
                checked={credoValido}
                onChange={(e) => setCredoValido(e.target.checked)}
                className="w-6 h-6 sm:w-5 sm:h-5"
              />
              <span>Credo válido (Equipamento/Traço)</span>
            </label>

            <div className="bg-slate-900 rounded p-2 sm:p-3">
              <span className="text-white text-sm sm:text-base block mb-2">Dados Extras de Sincronia:</span>
              <div className="flex items-center justify-center gap-3 sm:gap-4">
                <button
                  onClick={() => setDadosExtras(Math.max(0, dadosExtras - 1))}
                  className="bg-slate-700 text-white px-4 sm:px-5 py-2 sm:py-3 rounded hover:bg-slate-600 active:bg-slate-500 text-xl sm:text-2xl font-bold disabled:opacity-50"
                  disabled={dadosExtras === 0}
                >
                  -
                </button>
                <span className="text-white text-2xl sm:text-3xl font-bold min-w-[40px] text-center">{dadosExtras}</span>
                <button
                  onClick={() => setDadosExtras(Math.min(dadosDisponiveis, dadosExtras + 1))}
                  className="bg-slate-700 text-white px-4 sm:px-5 py-2 sm:py-3 rounded hover:bg-slate-600 active:bg-slate-500 text-xl sm:text-2xl font-bold disabled:opacity-50"
                  disabled={dadosExtras >= dadosDisponiveis}
                >
                  +
                </button>
              </div>
              <span className="text-gray-400 text-xs sm:text-sm block text-center mt-2">
                Disponíveis: {dadosDisponiveis}
              </span>
            </div>
          </div>

          <button
            onClick={rolarDados}
            className="w-full mt-4 bg-gradient-to-r from-yellow-600 to-orange-600 text-white py-4 sm:py-5 rounded-lg font-bold text-lg sm:text-xl hover:from-yellow-500 hover:to-orange-500 active:scale-95 transition-all shadow-lg"
          >
            🎲 Rolar {6 + dadosExtras} Dados
          </button>
        </div>

        {/* Resultado */}
        {resultado && (
          <div className="bg-slate-800 rounded-lg p-3 sm:p-4 border border-slate-700">
            <h2 className="text-base sm:text-lg font-bold text-white mb-3">Resultado</h2>
            
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-4">
              {resultado.rolagens.map((valor, idx) => (
                <div
                  key={idx}
                  className="bg-slate-900 border-2 border-slate-600 rounded-lg p-2 sm:p-3 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center"
                >
                  <Simbolo valor={valor} className="text-3xl sm:text-4xl" />
                </div>
              ))}
            </div>

            <div className="space-y-2 text-white text-sm sm:text-base">
              <div className="bg-slate-900 p-2 rounded">
                <strong>Alvo ({simbolos[character.abordagens[abordagemSelecionada].valor].nome}):</strong> {resultado.contagem.alvo}
              </div>
              {resultado.credosContados > 0 && (
                <div className="bg-slate-900 p-2 rounded">
                  <strong>Credos:</strong> {resultado.credosContados}
                </div>
              )}
              <div className="bg-slate-900 p-2 rounded">
                <strong>Sucessos:</strong> {resultado.sucessos} / <strong>Dificuldade:</strong> {resultado.dificuldade}
              </div>
              
              <div className={`text-xl sm:text-2xl font-bold mt-3 p-3 rounded text-center ${resultado.sucesso ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
                {resultado.sucesso ? '✓ SUCESSO' : '✗ FALHA'}
              </div>

              {resultado.sucesso && resultado.aumentosLivres > 0 && (
                <div className="bg-green-900/30 border border-green-700 rounded p-2 sm:p-3">
                  <strong className="text-green-300">Aumentos Livres:</strong> {resultado.aumentosLivres}
                </div>
              )}

              {resultado.sucesso && resultado.usouAumento && (
                <div className="bg-blue-900/30 border border-blue-700 rounded p-2 sm:p-3">
                  <strong className="text-blue-300">Aumento Declarado!</strong>
                </div>
              )}

              {!resultado.sucesso && resultado.reves && (
                <div className={`${resultado.reves === 'maior' ? 'bg-red-900/50 border-red-700' : 'bg-orange-900/50 border-orange-700'} border rounded p-2 sm:p-3`}>
                  <strong className={resultado.reves === 'maior' ? 'text-red-300' : 'text-orange-300'}>
                    {resultado.reves === 'maior' ? 'REVÉS MAIOR' : 'REVÉS'}
                  </strong> ({resultado.contagem.abstergo} Abstergo)
                </div>
              )}

              {resultado.precisaEscolherFrustracao && (
                <div className="bg-yellow-900/50 border border-yellow-700 rounded p-3 mt-3">
                  <strong className="text-yellow-300 block mb-2 text-sm sm:text-base">
                    {abordagemSelecionada.toUpperCase()} já frustrada!<br />Escolha outra:
                  </strong>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(character.abordagens)
                      .filter(([key, abordagem]) => key !== abordagemSelecionada && !abordagem.frustrada)
                      .map(([key, abordagem]) => (
                        <button
                          key={key}
                          onClick={() => marcarFrustracao(key)}
                          className="bg-yellow-700 hover:bg-yellow-600 active:bg-yellow-500 text-white px-3 py-2 rounded capitalize text-sm sm:text-base flex items-center justify-center gap-1"
                        >
                          <Simbolo valor={abordagem.valor} className="text-lg" />
                          <span>{key}</span>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Legenda */}
        <div className="bg-slate-800 rounded-lg p-3 sm:p-4 border border-slate-700">
          <h2 className="text-base sm:text-lg font-bold text-white mb-2 sm:mb-3">Legenda</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.entries(simbolos).map(([num, simbolo]) => (
              <div key={num} className="flex items-center gap-2 text-white text-sm sm:text-base">
                <Simbolo valor={parseInt(num)} className="text-xl sm:text-2xl" />
                <span className="truncate">{simbolo.nome}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

ReactDOM.render(<App />, document.getElementById('root'));