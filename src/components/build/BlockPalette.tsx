import { BLOCK_TYPES } from '../../data/blockTypes';
import type { BlockType } from '../../types';
import {
  Play,
  Mail,
  Clock,
  GitFork,
  Pencil,
  CheckCircle2,
  OctagonX,
} from 'lucide-react';

const ICONS: Record<BlockType, typeof Play> = {
  entry: Play,
  message: Mail,
  wait: Clock,
  decision: GitFork,
  task: Pencil,
  goal: CheckCircle2,
  exit: OctagonX,
};

type Props = {
  onAdd: (type: BlockType) => void;
};

export function BlockPalette({ onAdd }: Props) {
  const onDragStart = (e: React.DragEvent, type: BlockType) => {
    e.dataTransfer.setData('application/flow-block', type);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="block-palette no-print" role="toolbar" aria-label="Block palette">
      <span className="palette-label">Drag blocks onto the canvas</span>
      <div className="palette-items">
        {BLOCK_TYPES.map((b) => {
          const Icon = ICONS[b.type];
          return (
            <button
              key={b.type}
              type="button"
              className="palette-item"
              style={{ borderColor: b.colour }}
              draggable
              onDragStart={(e) => onDragStart(e, b.type)}
              onClick={() => onAdd(b.type)}
              title={`${b.plainName} → ${b.mcnMapping}`}
            >
              <Icon size={16} style={{ color: b.colour }} />
              <span>{b.plainName}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
