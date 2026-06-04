import React, {useCallback, useEffect, useMemo, useState} from 'react';
import "./App.css";
import BoardComponent from "./components/BoardComponent";
import {Board} from "./models/Board";
import {Player} from "./models/Player";
import {Colors} from "./models/Colors";
import LostFigures from "./components/LostFigures";
import Timer from "./components/Timer";
import PromotionModal from "./components/PromotionModal";
import {Queen} from "./models/figures/Queen";
import {Rook} from "./models/figures/Rook";
import {Bishop} from "./models/figures/Bishop";
import {Knight} from "./models/figures/Knight";
import {Cell} from "./models/Cell";

const App = () => {
  const [board, setBoard] = useState(new Board())
  const whitePlayer = useMemo(() => new Player(Colors.WHITE), [])
  const blackPlayer = useMemo(() => new Player(Colors.BLACK), [])
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [gameOver, setGameOver] = useState(false)
  const [winner, setWinner] = useState<Colors | null>(null)
  const [promotionCell, setPromotionCell] = useState<null | {x:number,y:number,color:Colors}>(null)

  const restart = useCallback(() => {
    const newBoard = new Board();
    newBoard.initCells()
    newBoard.addFigures()
    setBoard(newBoard)
    setCurrentPlayer(whitePlayer)
    setGameOver(false)
    setWinner(null)
  }, [whitePlayer])

  useEffect(() => {
    restart()
  }, [restart])

  function swapPlayer() {
    setCurrentPlayer(currentPlayer?.color === Colors.WHITE ? blackPlayer : whitePlayer)
  }

  function handleGameOver(color: Colors) {
    setGameOver(true)
    setWinner(color)
  }

  function handlePromoteRequest(cell: Cell) {
    setPromotionCell({x: cell.x, y: cell.y, color: cell.figure?.color ?? Colors.WHITE})
  }

  function applyPromotion(choice: 'q'|'r'|'b'|'n') {
    if (!promotionCell) return;
    const target = board.getCell(promotionCell.x, promotionCell.y);
    let newFigure;
    switch (choice) {
      case 'r':
        newFigure = new Rook(promotionCell.color, target);
        break;
      case 'b':
        newFigure = new Bishop(promotionCell.color, target);
        break;
      case 'n':
        newFigure = new Knight(promotionCell.color, target);
        break;
      case 'q':
      default:
        newFigure = new Queen(promotionCell.color, target);
        break;
    }
    target.setFigure(newFigure);
    setBoard(board.getCopyBoard());
    setPromotionCell(null);
  }

  function cancelPromotion() {
    setPromotionCell(null);
  }

  return (
    <div className="app">
      <Timer
        restart={restart}
        currentPlayer={currentPlayer}
        gameOver={gameOver}
        onGameOver={handleGameOver}
      />
      <BoardComponent
        board={board}
        setBoard={setBoard}
        currentPlayer={currentPlayer}
        swapPlayer={swapPlayer}
        gameOver={gameOver}
        onGameOver={handleGameOver}
        onPromoteRequest={handlePromoteRequest}
      />
      <div>
        {gameOver && <h2>Партия окончена. Победили {winner}</h2>}
        <LostFigures
          title="Черные фигуры"
          figures={board.lostBlackFigures}
        />
        <LostFigures
          title="Белые фигуры"
          figures={board.lostWhiteFigures}
        />
      </div>
      {promotionCell && (
        <PromotionModal color={promotionCell.color} onChoose={applyPromotion} onCancel={cancelPromotion} />
      )}
    </div>
  );
};

export default App;
