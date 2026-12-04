import { useState, type CSSProperties } from 'react';
import { BLOCK_TYPES } from '../../data/blockTypes';
import type { BlockType } from '../../types';
import { BLOCK_ICONS } from './blockIcons';

type Props = {
  onAdd: (type: BlockType) => void;
};

/**
 * Vertical shelf of building blocks. Each block teaches: hover or focus
 * shows what it does, an example, and a question for the room.
 */
export function BlockPalette({ onAdd }: Props) {
  const [open, setOpen] = useState<BlockType | null>(null);

  const onDragStart = (e: React.DragEvent, type: BlockType) => {
    e.dataTransfer.setData('application/flow-block', type);
    e.dataTransfer.effectAllowed = 'move';
    setOpen(null);
  };

  return (
    <nav className="block-shelf no-print" aria-label="Building blocks">
      <h2 className="shelf-title">Blocks</h2>
      <p className="shelf-hint">Click to add the next step, or drag</p>
      <ul>
        {BLOCK_TYPES.map((b) => {
          const Icon = BLOCK_ICONS[b.type];
          const isOpen = open === b.type;
          return (
            <li
              key={b.type}
              onMouseEnter={() => setOpen(b.type)}
              onMouseLeave={() => setOpen(null)}
              style={{ '--c': b.colour } as CSSProperties}
            >
              <button
                type="button"
                className="shelf-item"
                draggable
                onDragStart={(e) => onDragStart(e, b.type)}
                onClick={() => onAdd(b.type)}
                onFocus={() => setOpen(b.type)}
                onBlur={() => setOpen(null)}
                aria-describedby={isOpen ? `learn-${b.type}` : undefined}
              >
                <span className="shelf-icon" aria-hidden>
                  <Icon size={18} strokeWidth={2.2} />
                </span>
                <span className="shelf-name">{b.shortName}</span>
              </button>
              {isOpen && (
                <div className="learn-card" role="tooltip" id={`learn-${b.type}`}>
                  <p className="learn-title">
                    {b.plainName}
                    <span>In Marketing Cloud Next: {b.mcnMapping}</span>
                  </p>
                  <p>{b.learn.what}</p>
                  <p className="learn-example">
                    <strong>For example</strong> {b.learn.example}
                  </p>
                  <p className="learn-ask">
                    <strong>Ask the room</strong> {b.learn.ask}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
