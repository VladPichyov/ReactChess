import React, {FC, useEffect, useRef, useState} from 'react';
import {Board} from "../models/Board";
import CellComponent from "./CellComponent";
import {Cell} from "../models/Cell";
import {Player} from "../models/Player";
import {Colors} from "../models/Colors";

interface BoardProps {
  board: Board;
  setBoard: (board: Board) => void;
  currentPlayer: Player | null;
  swapPlayer: () => void;
  gameOver: boolean;
  onGameOver: (winner: Colors) => void;
  onPromoteRequest: (cell: Cell) => void;
}

const BoardComponent: FC<BoardProps> = ({board, setBoard, currentPlayer, swapPlayer, gameOver, onGameOver, onPromoteRequest}) => {
  const [selectedCell, setSelectedCell] = useState<Cell | null>(null);
  const boardRef = useRef(board);
  const isCheck = currentPlayer ? board.isCheck(currentPlayer.color) : false;
  const checkedKingCell = isCheck && currentPlayer ? board.getKing(currentPlayer.color) : null;
  const isGameOver = currentPlayer ? board.isCheckMate(currentPlayer.color) : false;
  const statusText = currentPlayer
    ? board.isCheckMate(currentPlayer.color)
      ? 'Мат'
      : isCheck
        ? 'Шах'
        : ''
    : '';

  function click(cell: Cell) {
    if (gameOver || isGameOver) {
      return;
    }

    if (selectedCell && selectedCell !== cell && selectedCell.figure?.canMove(cell)) {
      if (!board.isMoveSafe(selectedCell, cell)) {
        return;
      }

      const promotion = selectedCell.moveFigure(cell);
      const nextPlayerColor = currentPlayer?.color === Colors.WHITE ? Colors.BLACK : Colors.WHITE;
      swapPlayer()
      if (board.isCheckMate(nextPlayerColor)) {
        onGameOver(currentPlayer?.color ?? nextPlayerColor);
      }
      if (promotion) {
        // ask UI to show promotion modal for target cell
        onPromoteRequest(cell);
      }
      setSelectedCell(null);
      setBoard(board.getCopyBoard())
    } else {
      if (cell.figure?.color === currentPlayer?.color) {
        setSelectedCell(cell);
      }
    }
  }

  useEffect(() => {
    boardRef.current = board;
  }, [board])

  useEffect(() => {
    boardRef.current.highlightCells(selectedCell)
    setBoard(boardRef.current.getCopyBoard())
  }, [selectedCell, setBoard])


  return (
    <div>
      <h3>Текущий игрок {currentPlayer?.color} {statusText && `- ${statusText}`}</h3>
      <div className="board">
        {board.cells.map((row, index) =>
          <React.Fragment key={index}>
            {row.map(cell =>
              <CellComponent
                click={click}
                cell={cell}
                key={cell.id}
                selected={cell.x === selectedCell?.x && cell.y === selectedCell?.y}
                checked={cell.x === checkedKingCell?.x && cell.y === checkedKingCell?.y}
              />
            )}
          </React.Fragment>
        )}
      </div>
    </div>
  );
};

export default BoardComponent;
