import React, {FC, useEffect, useRef, useState} from 'react';
import {Player} from "../models/Player";
import {Colors} from "../models/Colors";

interface TimerProps {
  currentPlayer: Player | null;
  restart: () => void;
  gameOver: boolean;
  onGameOver: (winner: Colors) => void;
}

const Timer: FC<TimerProps> = ({currentPlayer, restart, gameOver, onGameOver}) => {
  const [blackTime, setBlackTime] = useState(300)
  const [whiteTime, setWhiteTime] = useState(300);
  const timer = useRef<null | ReturnType<typeof setInterval>>(null)

  useEffect(() => {
    if (timer.current) {
      clearInterval(timer.current)
    }

    if (!currentPlayer || gameOver) {
      return;
    }

    const callback = currentPlayer.color === Colors.WHITE ? decrementWhiteTimer : decrementBlackTimer
    timer.current = setInterval(callback, 1000)

    return () => {
      if (timer.current) {
        clearInterval(timer.current)
      }
    }
  }, [currentPlayer, gameOver])

  function decrementBlackTimer() {
    setBlackTime(prev => {
      const next = Math.max(0, prev - 1)
      if (prev > 0 && next === 0) {
        if (timer.current) {
          clearInterval(timer.current)
          timer.current = null
        }
        if (!gameOver) onGameOver(Colors.WHITE)
      }
      return next
    })
  }
  function decrementWhiteTimer() {
    setWhiteTime(prev => {
      const next = Math.max(0, prev - 1)
      if (prev > 0 && next === 0) {
        if (timer.current) {
          clearInterval(timer.current)
          timer.current = null
        }
        if (!gameOver) onGameOver(Colors.BLACK)
      }
      return next
    })
  }

  const handleRestart = () => {
    setWhiteTime(300)
    setBlackTime(300)
    restart()
  }

  return (
    <div>
      <div>
        <button onClick={handleRestart}>Restart game</button>
      </div>
      <h2>Черные - {blackTime}</h2>
      <h2>Белые - {whiteTime}</h2>
    </div>
  );
};

export default Timer;
