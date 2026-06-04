import {Figure, FigureNames} from "./Figure";
import {Colors} from "../Colors";
import {Cell} from "../Cell";
import blackLogo from "../../assets/black-pawn.png";
import whiteLogo from "../../assets/white-pawn.png";

export class Pawn extends Figure {

  isFirstStep: boolean = true;

  constructor(color: Colors, cell: Cell) {
    super(color, cell);
    this.logo = color === Colors.BLACK ? blackLogo : whiteLogo;
    this.name = FigureNames.PAWN;
  }

  canMove(target: Cell): boolean {
    if(!super.canMove(target))
      return false;
    const direction = this.cell.figure?.color === Colors.BLACK ? 1 : -1
    const firstStepDirection = this.cell.figure?.color === Colors.BLACK ? 2 : -2

    // Обычный шаг на 1 клетку: целевая клетка должна быть пуста
    if (target.x === this.cell.x && target.y === this.cell.y + direction) {
      if (this.cell.board.getCell(target.x, target.y).isEmpty()) {
        return true;
      }
    }

    // Первый ход на 2 клетки: проверяем, что обе клетки (промежуточная и целевая) пусты
    if (this.isFirstStep && target.x === this.cell.x && target.y === this.cell.y + firstStepDirection) {
      const intermediate = this.cell.board.getCell(this.cell.x, this.cell.y + direction);
      const destination = this.cell.board.getCell(target.x, target.y);
      if (intermediate.isEmpty() && destination.isEmpty()) {
        return true;
      }
    }

    if(target.y === this.cell.y + direction
    && (target.x === this.cell.x + 1 || target.x === this.cell.x - 1)
    && this.cell.isEnemy(target)) {
      return true;
    }

    return false;
  }

  moveFigure(target: Cell) {
    super.moveFigure(target);
    this.isFirstStep = false;
  }
}
