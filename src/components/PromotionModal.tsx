import React, {FC} from 'react';
import queenBlack from '../assets/black-queen.png';
import queenWhite from '../assets/white-queen.png';
import rookBlack from '../assets/black-rook.png';
import rookWhite from '../assets/white-rook.png';
import bishopBlack from '../assets/black-bishop.png';
import bishopWhite from '../assets/white-bishop.png';
import knightBlack from '../assets/black-knight.png';
import knightWhite from '../assets/white-knight.png';
import {Colors} from '../models/Colors';

interface Props {
  color: Colors;
  onChoose: (choice: 'q' | 'r' | 'b' | 'n') => void;
  onCancel: () => void;
}

const PromotionModal: FC<Props> = ({color, onChoose, onCancel}) => {
  const q = color === Colors.WHITE ? queenWhite : queenBlack;
  const r = color === Colors.WHITE ? rookWhite : rookBlack;
  const b = color === Colors.WHITE ? bishopWhite : bishopBlack;
  const n = color === Colors.WHITE ? knightWhite : knightBlack;

  const iconBg = color === Colors.WHITE ? '#222' : '#fff';
  const iconBorder = color === Colors.WHITE ? '2px solid #444' : '1px solid #ccc';

  return (
    <div style={{position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{background: 'white', padding: 20, borderRadius: 8, display: 'flex', gap: 12, alignItems: 'center'}}>
        {[{img: q, key: 'q'}, {img: r, key: 'r'}, {img: b, key: 'b'}, {img: n, key: 'n'}].map(item => (
          <button key={item.key} onClick={() => onChoose(item.key as any)} style={{border: 'none', background: 'transparent', padding: 0}}>
            <div style={{background: iconBg, borderRadius: 8, padding: 8, border: iconBorder, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <img src={item.img} alt={item.key} width={48} height={48}/>
            </div>
          </button>
        ))}
        <div style={{display:'flex', alignItems:'center'}}>
          <button onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default PromotionModal;
