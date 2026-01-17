import React, { useState, useEffect } from 'react';
import { Plus, Minus, Trophy, RotateCcw, Users, ChevronRight, History, Trash2, Share2, X, Dices, Settings, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

interface Player {
  id: string;
  name: string;
  avatar: string;
  color: string;
}

interface Round {
  number: number;
  scores: Record<string, number>;
  reward?: string;
}

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

const AVATARS = ['🦁', '🦊', '🐱', '🐼', '🐨', '🐯', '🐸', '🐙', '🦖', '🦄', '🚀', '⭐', '🍕', '🎮', '🏀', '🎭', '🥑', '🌮', '🎈', '👻', '💎', '🔥', '🌈', '🍦'];
const COLORS = ['#f43f5e', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#6366f1', '#14b8a6'];

const BADGES = {
  STREAK: { label: '🔥 En Racha', color: '#f43f5e' },
  PACIFIST: { label: '☮️ Pacifista', color: '#94a3b8' },
  SNIPER: { label: '🎯 Sniper', color: '#fbbf24' },
  RICH: { label: '💰 Millonario', color: '#10b981' },
  POOR: { label: '📉 En Quiebra', color: '#ef4444' },
  CONSTANT: { label: '⚖️ Constante', color: '#06b6d4' },
  RECOVERY: { label: '🔝 Remontada', color: '#8b5cf6' }
};

const App: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>(() => {
    const saved = localStorage.getItem('poggy_players');
    return saved ? JSON.parse(saved) : [];
  });
  const [rounds, setRounds] = useState<Round[]>(() => {
    const saved = localStorage.getItem('poggy_rounds');
    return saved ? JSON.parse(saved) : [];
  });
  const [view, setView] = useState<'start' | 'game' | 'history'>(players.length > 0 ? 'game' : 'start');
  const [newPlayerName, setNewPlayerName] = useState('');
  const [currentRoundScores, setCurrentRoundScores] = useState<Record<string, number>>({});
  const [currentReward, setCurrentReward] = useState('');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [countryCode, setCountryCode] = useState('57');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    localStorage.setItem('poggy_players', JSON.stringify(players));
    localStorage.setItem('poggy_rounds', JSON.stringify(rounds));
  }, [players, rounds]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const playVictorySound = () => {
    const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
    const context = new AudioContextClass();

    const playNote = (freq: number, startTime: number, duration: number) => {
      const osc = context.createOscillator();
      const gain = context.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.2, startTime + 0.05);
      gain.gain.linearRampToValueAtTime(0, startTime + duration);

      osc.connect(gain);
      gain.connect(context.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    const now = context.currentTime;
    playNote(440, now, 0.3); // A4
    playNote(554.37, now + 0.1, 0.3); // C#5
    playNote(659.25, now + 0.2, 0.5); // E5
  };

  const playClickSound = () => {
    const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
    const context = new AudioContextClass();

    const osc = context.createOscillator();
    const gain = context.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, context.currentTime + 0.05);

    gain.gain.setValueAtTime(0.1, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(context.destination);

    osc.start();
    osc.stop(context.currentTime + 0.05);
  };

  const addPlayer = () => {
    const name = newPlayerName.trim();
    if (!name) {
      addToast('El nombre no puede estar vacío', 'error');
      return;
    }
    if (players.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      addToast('Este jugador ya existe', 'error');
      return;
    }

    const randomAvatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];

    setPlayers([...players, {
      id: Date.now().toString(),
      name,
      avatar: randomAvatar,
      color: randomColor
    }]);
    addToast(`${name} se ha unido`, 'success');
    setNewPlayerName('');
  };

  const randomizeAvatar = (id: string) => {
    const randomAvatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];

    setPlayers(prev => prev.map(p =>
      p.id === id ? { ...p, avatar: randomAvatar, color: randomColor } : p
    ));
    playClickSound();
  };

  const removePlayer = (id: string) => {
    const player = players.find(p => p.id === id);
    if (!player) return;

    if (confirm(`¿Eliminar a ${player.name}? Se borrarán sus puntos del historial.`)) {
      setPlayers(players.filter(p => p.id !== id));
      // Cleanup rounds data for this player
      setRounds(prevRounds => prevRounds.map(round => {
        const newScores = { ...round.scores };
        delete newScores[id];
        return { ...round, scores: newScores };
      }));
      addToast(`${player.name} eliminado`, 'info');
    }
  };

  const startGame = () => {
    if (players.length > 0) {
      setView('game');
    }
  };

  const updateScore = (playerId: string, delta: number) => {
    setCurrentRoundScores(prev => ({
      ...prev,
      [playerId]: (prev[playerId] || 0) + delta
    }));
    playClickSound();
  };

  const finishRound = () => {
    const newRound: Round = {
      number: rounds.length + 1,
      scores: { ...currentRoundScores },
      reward: currentReward.trim() || undefined
    };
    setRounds([...rounds, newRound]);
    setCurrentRoundScores({});
    setCurrentReward('');
    addToast(`Ronda ${newRound.number} finalizada`, 'success');
    playVictorySound();

    // Check if someone won significantly or just celebration toast
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#334155', '#94a3b8', '#cbd5e1']
    });
  };

  const resetGame = () => {
    if (confirm('¿Estás seguro de que deseas reiniciar todo el juego?')) {
      setRounds([]);
      setCurrentRoundScores({});
      setView('start');
      addToast('El juego ha sido reiniciado', 'info');
    }
  };

  const clearPlayers = () => {
    if (confirm('¿Borrar todos los jugadores y datos?')) {
      setPlayers([]);
      setRounds([]);
      setView('start');
      addToast('Todos los datos han sido borrados', 'error');
    }
  }

  const hardReset = () => {
    if (confirm('⚠️ ¡ATENCIÓN! Esto borrará permanentemente TODOS los datos de la aplicación y reiniciará el almacenamiento. ¿Estás seguro?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const playerTotals = React.useMemo(() => {
    const totals: Record<string, number> = {};
    players.forEach(p => {
      totals[p.id] = rounds.reduce((sum, round) => sum + (round.scores[p.id] || 0), 0);
    });
    return totals;
  }, [players, rounds]);

  const getPlayerTotal = (playerId: string) => {
    return playerTotals[playerId] || 0;
  };

  const getRoundWinners = (round: Round) => {
    let max = -Infinity;
    Object.entries(round.scores).forEach(([, score]) => {
      if (score > max) max = score;
    });

    // Si el máximo puntaje es 0 o menor, consideramos que no hay ganador
    if (max <= 0) return [];

    return players
      .filter(p => round.scores[p.id] === max)
      .map(p => p.name);
  };

  const getPlayerBadges = (playerId: string) => {
    const badges: { label: string, color: string }[] = [];
    const currentScore = currentRoundScores[playerId] || 0;
    const totalScore = getPlayerTotal(playerId);

    // 1. Pacifista: 0 puntos en la ronda
    if (currentScore === 0 && rounds.length > 0) {
      badges.push(BADGES.PACIFIST);
    }

    // 2. Sniper: Puntuación exacta perfecta (ej: 10 o 20)
    if (currentScore === 10 || currentScore === 20) {
      badges.push(BADGES.SNIPER);
    }

    // 3. Millonario: El que tiene más puntos de todos
    const maxTotal = Math.max(...Object.values(playerTotals));
    if (totalScore === maxTotal && totalScore > 0) {
      badges.push(BADGES.RICH);
    }

    // 4. En Quiebra: El que tiene menos puntos de todos (si hay varios jugadores)
    const minTotal = Math.min(...Object.values(playerTotals));
    if (totalScore === minTotal && players.length > 1 && totalScore < maxTotal) {
      badges.push(BADGES.POOR);
    }

    // 5. Constante: Puntos iguales en las últimas 2 rondas (no 0)
    if (rounds.length >= 2) {
      const lastR = rounds[rounds.length - 1].scores[playerId] || 0;
      const prevR = rounds[rounds.length - 2].scores[playerId] || 0;
      if (lastR === prevR && lastR !== 0) {
        badges.push(BADGES.CONSTANT);
      }
    }

    // 6. En Racha: Ganó las últimas 3 rondas
    if (rounds.length >= 3) {
      const last3 = rounds.slice(-3);
      const wonLast3 = last3.every(r => {
        const winners = getRoundWinners(r);
        const name = players.find(p => p.id === playerId)?.name;
        return name && winners.includes(name);
      });
      if (wonLast3) badges.push(BADGES.STREAK);
    }

    // 7. Remontada: Ganó la última ronda viniendo de atrás (no era el líder total)
    if (rounds.length >= 1) {
      const lastRound = rounds[rounds.length - 1];
      const winners = getRoundWinners(lastRound);
      const name = players.find(p => p.id === playerId)?.name;
      const prevTotal = rounds.slice(0, -1).reduce((sum, r) => sum + (r.scores[playerId] || 0), 0);
      const maxPrevTotal = Math.max(...players.map(p => rounds.slice(0, -1).reduce((sum, r) => sum + (r.scores[p.id] || 0), 0)));

      if (name && winners.includes(name) && prevTotal < maxPrevTotal) {
        badges.push(BADGES.RECOVERY);
      }
    }

    return badges;
  };

  const getOverallWinners = () => {
    if (players.length === 0) return [];

    let max = -Infinity;
    players.forEach(p => {
      const total = getPlayerTotal(p.id);
      if (total > max) max = total;
    });

    return players.filter(p => getPlayerTotal(p.id) === max);
  };

  const generateMessage = () => {
    const winners = getOverallWinners();
    if (winners.length === 0) return "";

    let message = `🏆 *Resultados de Poggy* \n\n`;

    if (winners.length > 1) {
      message += `🤝 *Empate entre:* ${winners.map(w => w.name).join(', ')} (${getPlayerTotal(winners[0].id)} pts)\n\n`;
    } else {
      message += `⭐ *Ganador:* ${winners[0].name} (${getPlayerTotal(winners[0].id)} pts)\n\n`;
    }

    message += `👤 *Participantes:*\n`;
    players.forEach(p => {
      message += `• ${p.name}: ${getPlayerTotal(p.id)} pts\n`;
    });
    message += `\n¡Partida terminada en Poggy! 🚀`;
    return message;
  };

  const handleShare = () => {
    const message = generateMessage();
    if (!message) return;

    const cleanCode = countryCode.replace(/\D/g, '');
    const cleanPhone = phoneNumber.replace(/\D/g, '');

    if (cleanCode.length === 0 || cleanPhone.length < 7) {
      addToast('Introduce un código y número válidos', 'error');
      return;
    }

    const fullPhone = cleanCode + cleanPhone;
    const encodedMessage = encodeURIComponent(message);
    const url = `https://api.whatsapp.com/send?phone=${fullPhone}&text=${encodedMessage}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setIsShareModalOpen(false);
  };

  const copyToClipboard = () => {
    const message = generateMessage();
    if (!message) return;

    navigator.clipboard.writeText(message).then(() => {
      addToast('¡Copiado al portapapeles! 📋', 'success');
    }).catch(err => {
      console.error('Error al copiar: ', err);
    });
  };

  return (
    <div className="container" style={{ position: 'relative' }}>
      {/* Settings Button */}
      <div style={{ position: 'absolute', top: '1rem', left: '1rem', zIndex: 10 }}>
        <button
          className="btn btn-secondary"
          style={{ padding: '0.6rem', background: 'rgba(0,0,0,0.3)' }}
          onClick={() => setIsSettingsOpen(!isSettingsOpen)}
        >
          <Settings size={20} color={isSettingsOpen ? 'var(--primary)' : 'var(--text-muted)'} />
        </button>

        <AnimatePresence>
          {isSettingsOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsSettingsOpen(false)}
                style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1 }}
              />
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="glass"
                style={{
                  position: 'absolute',
                  top: '3.5rem',
                  left: 0,
                  width: '260px',
                  padding: '1.5rem',
                  boxShadow: '0 15px 50px rgba(0,0,0,0.5)',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}
              >
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  Configuración
                </h3>
                <div style={{ background: 'rgba(244, 63, 94, 0.1)', padding: '1rem', borderRadius: '1rem', border: '1px solid rgba(244, 63, 94, 0.2)' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.8rem', color: '#fca5a5' }}>
                    <AlertTriangle size={18} />
                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>¿App actualizada?</span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    Si notas errores tras una actualización, recomendamos limpiar el almacenamiento local.
                  </p>
                  <button
                    className="btn btn-primary"
                    style={{ width: '100%', padding: '0.6rem', fontSize: '0.8rem', background: '#f43f5e' }}
                    onClick={hardReset}
                  >
                    Hard Reset (Limpiar Todo)
                  </button>
                </div>
                <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Poggy v1.0.0
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Header */}
      <header>
        <motion.h1
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          onClick={() => setView('game')}
          style={{ cursor: 'pointer' }}
        >
          Poggy
        </motion.h1>
      </header>

      <main>
        <AnimatePresence mode="wait">
          {view === 'start' && (
            <motion.div
              key="start"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass"
              style={{ padding: '2rem' }}
            >
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <Users size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
                <h2>Registro de Jugadores</h2>
                <p style={{ color: 'var(--text-muted)' }}>Añade a los valientes que competirán hoy.</p>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
                <input
                  className="input-glass"
                  placeholder="Nombre del jugador..."
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addPlayer()}
                />
                <button className="btn btn-primary" onClick={addPlayer}>
                  <Plus size={24} />
                </button>
              </div>

              <div style={{ minHeight: '100px', marginBottom: '2rem' }}>
                {players.map(player => (
                  <motion.div
                    layout
                    key={player.id}
                    className="glass player-card"
                    style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '0.8rem', padding: '0.8rem 1rem', marginBottom: '0.5rem' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: `${player.color}20`,
                        border: `1px solid ${player.color}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.2rem'
                      }}>
                        {player.avatar}
                      </div>
                      <span>{player.name}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                      <button
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                        onClick={() => randomizeAvatar(player.id)}
                        title="Randomizar Avatar"
                      >
                        <Dices size={18} />
                      </button>
                      <button
                        style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer' }}
                        onClick={() => removePlayer(player.id)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              <button
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={startGame}
                disabled={players.length === 0}
              >
                Empezar Partida <ChevronRight size={20} />
              </button>

              {players.length > 0 && (
                <button
                  className="btn btn-secondary"
                  style={{ width: '100%', marginTop: '2rem', opacity: 0.5, border: '1px dashed rgba(255,255,255,0.1)', color: 'var(--accent)' }}
                  onClick={clearPlayers}
                >
                  <Trash2 size={16} />
                  <span style={{ fontSize: '0.85rem' }}>Eliminar Todos los Jugadores</span>
                </button>
              )}
            </motion.div>
          )}

          {view === 'game' && (
            <motion.div
              key="game"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.5rem' }}>Ronda {rounds.length + 1}</h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-secondary" onClick={() => setView('history')} title="Ver Historial">
                    <History size={18} />
                    <span style={{ fontSize: '0.85rem' }}>Historial</span>
                  </button>
                </div>
              </div>

              {players.map(player => (
                <div key={player.id} className="glass player-card animate-in">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '1rem',
                      background: `${player.color}20`,
                      border: `1px solid ${player.color}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.8rem',
                      boxShadow: `0 0 15px ${player.color}30`
                    }}>
                      {player.avatar}
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.2rem', marginBottom: '0.1rem' }}>{player.name}</h3>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                        {getPlayerBadges(player.id).map((badge, idx) => (
                          <span key={idx} style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem', borderRadius: '0.5rem', background: `${badge.color}20`, color: badge.color, border: `1px solid ${badge.color}40`, fontWeight: 'bold' }}>
                            {badge.label}
                          </span>
                        ))}
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Total: <span style={{ color: player.color, fontWeight: 'bold' }}>{getPlayerTotal(player.id)}</span>
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.5rem' }} onClick={() => updateScore(player.id, -1)}>
                      <Minus size={20} />
                    </button>
                    <span className="score-badge">
                      {currentRoundScores[player.id] || 0}
                    </span>
                    <button className="btn btn-primary" style={{ padding: '0.5rem' }} onClick={() => updateScore(player.id, 1)}>
                      <Plus size={20} />
                    </button>
                  </div>
                </div>
              ))}

              <div style={{ marginTop: '2rem', marginBottom: '1.5rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'block' }}>Premio de la ronda (Opcional)</label>
                <input
                  className="input-glass"
                  placeholder="Ej: Una pizza, 5 tokens..."
                  value={currentReward}
                  onChange={(e) => setCurrentReward(e.target.value)}
                />
              </div>

              <button
                className="btn btn-primary"
                style={{ width: '100%', padding: '1.2rem' }}
                onClick={finishRound}
              >
                Finalizar Ronda
              </button>

              <button
                className="btn btn-secondary"
                style={{ width: '100%', marginTop: '3rem', opacity: 0.6, border: '1px dashed rgba(255,255,255,0.1)' }}
                onClick={resetGame}
              >
                <RotateCcw size={16} />
                <span style={{ fontSize: '0.85rem' }}>Reiniciar Toda la Partida</span>
              </button>
            </motion.div>
          )}

          {view === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2>Historial</h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-secondary" onClick={() => setIsShareModalOpen(true)}>
                    <Share2 size={18} />
                  </button>
                  <button className="btn btn-secondary" onClick={() => setView('game')}>
                    Volver
                  </button>
                </div>
              </div>

              {rounds.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }} className="glass">
                  No hay rondas registradas aún.
                </div>
              ) : (
                <>
                  {(() => {
                    const winners = getOverallWinners();
                    return (
                      <div className="glass" style={{ padding: '1.5rem', marginBottom: '2rem', textAlign: 'center', border: '1px solid var(--primary)' }}>
                        <Trophy size={40} color="var(--primary)" style={{ marginBottom: '0.5rem' }} />
                        <h3 style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>{winners.length > 1 ? 'Empate Técnico' : 'Ganador Actual'}</h3>
                        <p style={{ fontSize: winners.length > 2 ? '1.5rem' : '1.8rem', fontWeight: 'bold' }}>
                          {winners.map(w => w.name).join(' & ')}
                        </p>
                        <p style={{ color: 'var(--secondary)', fontWeight: '600' }}>{getPlayerTotal(winners[0]?.id || '')} Puntos</p>
                      </div>
                    );
                  })()}

                  {rounds.slice().reverse().map(round => {
                    const roundWinners = getRoundWinners(round);
                    return (
                      <div key={round.number} className="glass" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <h4 style={{ color: 'var(--primary)' }}>Ronda {round.number}</h4>
                          <span style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.1)', padding: '0.2rem 0.6rem', borderRadius: '1rem' }}>
                            {roundWinners.length === 0
                              ? 'Ninguno'
                              : (roundWinners.length > 1 ? 'Empate: ' : 'Ganador: ') + roundWinners.join(', ')}
                          </span>
                        </div>
                        {round.reward && (
                          <div style={{ fontSize: '0.85rem', color: 'var(--secondary)', marginBottom: '0.8rem', fontStyle: 'italic' }}>
                            🏆 Premio: {round.reward}
                          </div>
                        )}
                        <div style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', display: 'grid', gap: '0.5rem' }}>
                          {players.map(p => (
                            <div key={p.id} style={{ fontSize: '0.85rem' }}>
                              <span style={{ color: 'var(--text-muted)' }}>{p.name}:</span> {round.scores[p.id] || 0}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  <button
                    className="btn btn-secondary"
                    style={{ width: '100%', marginTop: '1rem', color: 'var(--accent)' }}
                    onClick={clearPlayers}
                  >
                    Borrar todos los datos
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer style={{ marginTop: 'auto', padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
        Poggy App • Made with Love
      </footer>

      {/* Share Modal */}
      <AnimatePresence>
        {isShareModalOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsShareModalOpen(false)}
              style={{ position: 'absolute', width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)' }}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="glass"
              style={{ width: '100%', maxWidth: '400px', padding: '2rem', position: 'relative', zIndex: 101 }}
            >
              <button
                onClick={() => setIsShareModalOpen(false)}
                style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
              <h3 style={{ marginBottom: '1rem' }}>Compartir por WhatsApp</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Introduce el código de país y el número para enviar el resumen.
              </p>

              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                <div style={{ width: '80px' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.3rem', display: 'block' }}>Código</label>
                  <input
                    className="input-glass"
                    placeholder="57"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    style={{ textAlign: 'center' }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.3rem', display: 'block' }}>Número</label>
                  <input
                    className="input-glass"
                    placeholder="1234567890"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                  />
                </div>
              </div>

              <button className="btn btn-primary" style={{ width: '100%', marginBottom: '0.8rem' }} onClick={handleShare}>
                Enviar a WhatsApp
              </button>
              <button className="btn btn-secondary" style={{ width: '100%', fontSize: '0.9rem' }} onClick={copyToClipboard}>
                Copiar al portapapeles
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notifications */}
      <div style={{ position: 'fixed', bottom: '2rem', right: '1rem', left: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', pointerEvents: 'none', zIndex: 200, alignItems: 'center' }}>
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              style={{
                background: toast.type === 'success' ? 'rgba(16, 185, 129, 0.9)' :
                  toast.type === 'error' ? 'rgba(239, 68, 68, 0.9)' :
                    'rgba(30, 41, 59, 0.9)',
                color: 'white',
                padding: '0.8rem 1.2rem',
                borderRadius: '1rem',
                fontSize: '0.9rem',
                fontWeight: '600',
                boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
                maxWidth: '300px',
                textAlign: 'center',
                backdropFilter: 'blur(8px)',
                pointerEvents: 'auto',
                border: '1px solid rgba(255,255,255,0.1)'
              }}
            >
              {toast.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default App;
