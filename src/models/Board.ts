import {Cell} from "./Cell";
import {Colors} from "./Colors";
import {Pawn} from "./figures/Pawn";
import {King} from "./figures/King";
import {Queen} from "./figures/Queen";
import {Bishop} from "./figures/Bishop";
import {Knight} from "./figures/Knight";
import {Rook} from "./figures/Rook";
import {Figure, FigureNames} from "./figures/Figure";

export class Board {
  cells: Cell[][] = []
  lostBlackFigures: Figure[] = []
  lostWhiteFigures: Figure[] = []

  public initCells() {
    for (let i = 0; i < 8; i++) {
      const row: Cell[] = []
      for (let j = 0; j < 8; j++) {
        if ((i + j) % 2 !== 0) {
          row.push(new Cell(this, j, i, Colors.BLACK, null)) // Черные ячейки
        } else {
          row.push(new Cell(this, j, i, Colors.WHITE, null)) // белые
        }
      }
      this.cells.push(row);
    }
  }

  public getCopyBoard(): Board {
    const newBoard = new Board();
    newBoard.cells = this.cells;
    newBoard.lostWhiteFigures = this.lostWhiteFigures
    newBoard.lostBlackFigures = this.lostBlackFigures
    return newBoard;
  }

  public getFigures(): Figure[] {
    return this.cells.flatMap(row => row.filter(cell => !!cell.figure).map(cell => cell.figure as Figure));
  }

  public getKing(color: Colors): Cell | null {
    const king = this.getFigures().find(figure => figure.name === FigureNames.KING && figure.color === color);
    return king?.cell ?? null;
  }

  public isCellUnderAttack(target: Cell, attackingColor: Colors): boolean {
  return this.getFigures().some(figure => {
    if (figure.color !== attackingColor) {
      return false;
    }
    if (figure instanceof Pawn) {
      const direction = attackingColor === Colors.BLACK ? 1 : -1;

      return (
        Math.abs(figure.cell.x - target.x) === 1 &&
        target.y === figure.cell.y + direction
      );
    }

    const originalFigure = target.figure;
    target.figure = null;

    const canAttack = figure.canMove(target);

    target.figure = originalFigure;
    return canAttack;
  });
}
  public isCheck(color: Colors): boolean {
    const kingCell = this.getKing(color);

    if (!kingCell) {
      return false;
    }

    const attackingColor = color === Colors.WHITE ? Colors.BLACK : Colors.WHITE;
    return this.isCellUnderAttack(kingCell, attackingColor);
  }

  public isMoveSafe(selectedCell: Cell, target: Cell): boolean {
    const figure = selectedCell.figure;

    if (!figure || !figure.canMove(target)) {
      return false;
    }

    const originalTargetFigure = target.figure;

    selectedCell.figure = null;
    target.figure = figure;
    figure.cell = target;

    const isSafe = !this.isCheck(figure.color);

    target.figure = originalTargetFigure;
    figure.cell = selectedCell;
    selectedCell.figure = figure;

    return isSafe;
  }

  public hasSafeMove(color: Colors): boolean {
    for (const row of this.cells) {
      for (const cell of row) {
        if (cell.figure?.color !== color) {
          continue;
        }

        for (const targetRow of this.cells) {
          for (const target of targetRow) {
            if (this.isMoveSafe(cell, target)) {
              return true;
            }
          }
        }
      }
    }

    return false;
  }

  public isCheckMate(color: Colors): boolean {
    return this.isCheck(color) && !this.hasSafeMove(color);
  }

  public highlightCells(selectedCell: Cell | null) {
    for (let i = 0; i < this.cells.length; i++) {
      const row = this.cells[i];
      for (let j = 0; j < row.length; j++) {
        const target = row[j];
        target.available = !!selectedCell && this.isMoveSafe(selectedCell, target)
      }
    }
  }

  public getCell(x: number, y: number) {
    return this.cells[y][x]
  }

  private addPawns() {
    for (let i = 0; i < 8; i++) {
      new Pawn(Colors.BLACK, this.getCell(i, 1))
      new Pawn(Colors.WHITE, this.getCell(i, 6))
    }
  }

  private addKings() {
    new King(Colors.BLACK, this.getCell(4, 0))
    new King(Colors.WHITE, this.getCell(4, 7))
  }

  private addQueens() {
    new Queen(Colors.BLACK, this.getCell(3, 0))
    new Queen(Colors.WHITE, this.getCell(3, 7))
  }

  private addBishops() {
    new Bishop(Colors.BLACK, this.getCell(2, 0))
    new Bishop(Colors.BLACK, this.getCell(5, 0))
    new Bishop(Colors.WHITE, this.getCell(2, 7))
    new Bishop(Colors.WHITE, this.getCell(5, 7))
  }

  private addKnights() {
    new Knight(Colors.BLACK, this.getCell(1, 0))
    new Knight(Colors.BLACK, this.getCell(6, 0))
    new Knight(Colors.WHITE, this.getCell(1, 7))
    new Knight(Colors.WHITE, this.getCell(6, 7))
  }

  private addRooks() {
    new Rook(Colors.BLACK, this.getCell(0, 0))
    new Rook(Colors.BLACK, this.getCell(7, 0))
    new Rook(Colors.WHITE, this.getCell(0, 7))
    new Rook(Colors.WHITE, this.getCell(7, 7))
  }

  public addFigures() {
    this.addPawns()
    this.addKnights()
    this.addKings()
    this.addBishops()
    this.addQueens()
    this.addRooks()
  }
}
