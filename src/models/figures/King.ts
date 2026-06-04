import {Figure, FigureNames} from "./Figure";
import {Colors} from "../Colors";
import {Cell} from "../Cell";
import blackLogo from "../../assets/black-king.png";
import whiteLogo from "../../assets/white-king.png";
import {Rook} from "./Rook";

export class King extends Figure {
  constructor(color: Colors, cell: Cell) {
    super(color, cell);
    this.logo = color === Colors.BLACK ? blackLogo : whiteLogo;
    this.name = FigureNames.KING;
  }
  canMove(target: Cell): boolean {
    if(!super.canMove(target))
      return false;

    const dx = Math.abs(this.cell.x - target.x);
    const dy = Math.abs(this.cell.y - target.y);

    // Обычный ход короля на соседнюю клетку
    if (dx <= 1 && dy <= 1) return true;

    // Рокировка: движение на 2 клетки по горизонтали
    if (dy === 0 && dx === 2 && !this.moved) {
      const direction = target.x > this.cell.x ? 1 : -1;
      const rookX = direction === 1 ? 7 : 0;
      const rookCell = this.cell.board.getCell(rookX, this.cell.y);
      const rook = rookCell.figure;

      // Проверяем, что на той стороне стоит ладья и она не двигалась
      if (!rook || !(rook instanceof Rook) || rook.moved) return false;

      // Проверяем что между королем и ладьей нет фигур
      if (!this.cell.isEmptyHorizontal(rookCell)) return false;

      // Король не должен быть под шахом, и клетки, через которые он проходит и на которой встанет, не должны быть под атакой
      const attackingColor = this.color === Colors.WHITE ? Colors.BLACK : Colors.WHITE;
      if (this.cell.board.isCheck(this.color)) return false;

      const passCell = this.cell.board.getCell(this.cell.x + direction, this.cell.y);
      if (this.cell.board.isCellUnderAttack(passCell, attackingColor)) return false;
      if (this.cell.board.isCellUnderAttack(target, attackingColor)) return false;

      return true;
    }

    return false;
  }

  moveFigure(target: Cell) {
    // Если рокировка — переместить ладью рядом с королём
    if (Math.abs(target.x - this.cell.x) === 2) {
      const direction = target.x > this.cell.x ? 1 : -1;
      const rookX = direction === 1 ? 7 : 0;
      const rookCell = this.cell.board.getCell(rookX, this.cell.y);
      const rook = rookCell.figure as Rook | null;
      if (rook && rook instanceof Rook) {
        const newRookCell = this.cell.board.getCell(this.cell.x + direction, this.cell.y);
        // Убрать ладью с исходной клетки
        rookCell.figure = null;
        // Поставить ладью на новую клетку и пометить как сдвинутую
        newRookCell.setFigure(rook);
        rook.moveFigure(newRookCell);
      }
    }

    super.moveFigure(target);
  }
}
