import { type KeyboardEvent } from 'react';
import { BodyView, MuscleId, MuscleZone } from '../pages/exerciseExplorerData';
import styles from './MuscleViewer3D.module.css';

type Props = {
  selectedView: BodyView;
  selectedMuscleId: MuscleId;
  visibleMuscles: MuscleZone[];
  onSelect: (muscleId: MuscleId) => void;
};

type ShapeSpec =
  | {
      kind: 'ellipse';
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      rotate?: number;
    }
  | {
      kind: 'rect';
      x: number;
      y: number;
      width: number;
      height: number;
      rx: number;
      rotate?: number;
      originX?: number;
      originY?: number;
    };

type AreaSpec = {
  labelX: number;
  labelY: number;
  shapes: ShapeSpec[];
};

const VIEWPORT_FRAME = {
  x: 28,
  y: 14,
  width: 304,
  height: 732,
  rx: 152,
};

const IMAGE_LAYOUT: Record<
  BodyView,
  { x: number; y: number; width: number; height: number; preserveAspectRatio: string }
> = {
  front: {
    x: -26,
    y: 6,
    width: 414,
    height: 746,
    preserveAspectRatio: 'xMidYMid meet',
  },
  back: {
    x: VIEWPORT_FRAME.x,
    y: -30,
    width: VIEWPORT_FRAME.width,
    height: 804,
    preserveAspectRatio: 'xMidYMid slice',
  },
};

const FIGURE_AREAS: Record<BodyView, Partial<Record<MuscleId, AreaSpec>>> = {
  front: {
    shoulders: {
      labelX: 98,
      labelY: 134,
      shapes: [
        { kind: 'ellipse', cx: 128, cy: 162, rx: 34, ry: 24, rotate: -18 },
        { kind: 'ellipse', cx: 232, cy: 162, rx: 34, ry: 24, rotate: 18 },
      ],
    },
    biceps: {
      labelX: 274,
      labelY: 284,
      shapes: [
        { kind: 'ellipse', cx: 100, cy: 264, rx: 18, ry: 58, rotate: 12 },
        { kind: 'ellipse', cx: 260, cy: 264, rx: 18, ry: 58, rotate: -12 },
      ],
    },
    chest: {
      labelX: 272,
      labelY: 216,
      shapes: [
        { kind: 'ellipse', cx: 154, cy: 222, rx: 34, ry: 40, rotate: -8 },
        { kind: 'ellipse', cx: 206, cy: 222, rx: 34, ry: 40, rotate: 8 },
      ],
    },
    core: {
      labelX: 180,
      labelY: 350,
      shapes: [{ kind: 'rect', x: 144, y: 280, width: 72, height: 158, rx: 28 }],
    },
    quads: {
      labelX: 104,
      labelY: 516,
      shapes: [
        {
          kind: 'rect',
          x: 142,
          y: 434,
          width: 28,
          height: 168,
          rx: 16,
          rotate: 3,
          originX: 156,
          originY: 518,
        },
        {
          kind: 'rect',
          x: 190,
          y: 434,
          width: 28,
          height: 168,
          rx: 16,
          rotate: -3,
          originX: 204,
          originY: 518,
        },
      ],
    },
    calves: {
      labelX: 266,
      labelY: 658,
      shapes: [
        {
          kind: 'rect',
          x: 148,
          y: 612,
          width: 22,
          height: 106,
          rx: 12,
          rotate: 1,
          originX: 159,
          originY: 665,
        },
        {
          kind: 'rect',
          x: 190,
          y: 612,
          width: 22,
          height: 106,
          rx: 12,
          rotate: -1,
          originX: 201,
          originY: 665,
        },
      ],
    },
  },
  back: {
    upper_back: {
      labelX: 180,
      labelY: 182,
      shapes: [
        { kind: 'ellipse', cx: 150, cy: 220, rx: 40, ry: 66, rotate: -8 },
        { kind: 'ellipse', cx: 210, cy: 220, rx: 40, ry: 66, rotate: 8 },
      ],
    },
    triceps: {
      labelX: 272,
      labelY: 300,
      shapes: [
        { kind: 'ellipse', cx: 100, cy: 262, rx: 18, ry: 52, rotate: 12 },
        { kind: 'ellipse', cx: 260, cy: 262, rx: 18, ry: 52, rotate: -12 },
      ],
    },
    lower_back: {
      labelX: 98,
      labelY: 348,
      shapes: [{ kind: 'rect', x: 148, y: 300, width: 64, height: 118, rx: 22 }],
    },
    glutes: {
      labelX: 250,
      labelY: 442,
      shapes: [
        { kind: 'ellipse', cx: 156, cy: 432, rx: 36, ry: 38, rotate: 8 },
        { kind: 'ellipse', cx: 204, cy: 432, rx: 36, ry: 38, rotate: -8 },
      ],
    },
    hamstrings: {
      labelX: 104,
      labelY: 560,
      shapes: [
        {
          kind: 'rect',
          x: 142,
          y: 470,
          width: 28,
          height: 148,
          rx: 16,
          rotate: 4,
          originX: 156,
          originY: 544,
        },
        {
          kind: 'rect',
          x: 190,
          y: 470,
          width: 28,
          height: 148,
          rx: 16,
          rotate: -4,
          originX: 204,
          originY: 544,
        },
      ],
    },
    calves: {
      labelX: 262,
      labelY: 664,
      shapes: [
        {
          kind: 'rect',
          x: 146,
          y: 620,
          width: 22,
          height: 96,
          rx: 14,
          rotate: 2,
          originX: 157,
          originY: 668,
        },
        {
          kind: 'rect',
          x: 192,
          y: 620,
          width: 22,
          height: 96,
          rx: 14,
          rotate: -2,
          originX: 203,
          originY: 668,
        },
      ],
    },
  },
};

function renderShape(shape: ShapeSpec, key: string) {
  if (shape.kind === 'ellipse') {
    return (
      <ellipse
        key={key}
        className={styles.zoneShape}
        cx={shape.cx}
        cy={shape.cy}
        rx={shape.rx}
        ry={shape.ry}
        transform={shape.rotate ? `rotate(${shape.rotate} ${shape.cx} ${shape.cy})` : undefined}
      />
    );
  }

  const originX = shape.originX ?? shape.x + shape.width / 2;
  const originY = shape.originY ?? shape.y + shape.height / 2;

  return (
    <rect
      key={key}
      className={styles.zoneShape}
      x={shape.x}
      y={shape.y}
      width={shape.width}
      height={shape.height}
      rx={shape.rx}
      transform={shape.rotate ? `rotate(${shape.rotate} ${originX} ${originY})` : undefined}
    />
  );
}

function handleKeySelect(
  event: KeyboardEvent<SVGGElement>,
  muscleId: MuscleId,
  onSelect: (muscleId: MuscleId) => void,
) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    onSelect(muscleId);
  }
}

export function MuscleViewer3D({
  selectedView,
  selectedMuscleId,
  visibleMuscles,
  onSelect,
}: Props) {
  const imageLayout = IMAGE_LAYOUT[selectedView];

  return (
    <div className={styles.shell}>
      <div className={styles.viewerFrame}>
        <div className={styles.stageGlow} />
        <div className={styles.stageGrid} />

        <svg
          className={styles.figureSvg}
          viewBox="0 0 360 760"
          role="img"
          aria-label={`Interaktive ${selectedView === 'front' ? 'Front' : 'Rücken'}-Ansicht des Körpers`}
        >
          <defs>
            <clipPath id="anatomy-image-clip">
              <rect
                x={VIEWPORT_FRAME.x}
                y={VIEWPORT_FRAME.y}
                width={VIEWPORT_FRAME.width}
                height={VIEWPORT_FRAME.height}
                rx={VIEWPORT_FRAME.rx}
              />
            </clipPath>
          </defs>

          <rect
            className={styles.stageBackdrop}
            x={VIEWPORT_FRAME.x}
            y={VIEWPORT_FRAME.y}
            width={VIEWPORT_FRAME.width}
            height={VIEWPORT_FRAME.height}
            rx={VIEWPORT_FRAME.rx}
          />
          <image
            href={selectedView === 'front' ? '/branding/anatomy-front.webp' : '/branding/anatomy-back.jpg'}
            x={imageLayout.x}
            y={imageLayout.y}
            width={imageLayout.width}
            height={imageLayout.height}
            preserveAspectRatio={imageLayout.preserveAspectRatio}
            className={styles.referenceImage}
            clipPath="url(#anatomy-image-clip)"
          />
          <rect
            className={styles.imageTint}
            x={VIEWPORT_FRAME.x}
            y={VIEWPORT_FRAME.y}
            width={VIEWPORT_FRAME.width}
            height={VIEWPORT_FRAME.height}
            rx={VIEWPORT_FRAME.rx}
          />

          {visibleMuscles.map((muscle) => {
            const area = FIGURE_AREAS[selectedView][muscle.id];

            if (!area) {
              return null;
            }

            const isActive = selectedMuscleId === muscle.id;
            const labelWidth = Math.max(92, muscle.label.length * 7.6 + 30);

            return (
              <g
                key={`${selectedView}-${muscle.id}`}
                role="button"
                tabIndex={0}
                aria-label={`${muscle.label} auswählen`}
                aria-pressed={isActive}
                className={`${styles.zoneGroup} ${isActive ? styles.zoneGroupActive : ''}`}
                style={{ ['--zone-color' as string]: muscle.color }}
                onClick={() => onSelect(muscle.id)}
                onKeyDown={(event) => handleKeySelect(event, muscle.id, onSelect)}
              >
                {area.shapes.map((shape, index) => renderShape(shape, `${muscle.id}-${index}`))}

                <circle className={styles.zoneMarker} cx={area.labelX} cy={area.labelY} r={isActive ? 9 : 7} />
                <rect
                  className={styles.labelRect}
                  x={area.labelX - labelWidth / 2}
                  y={area.labelY + 14}
                  width={labelWidth}
                  height={34}
                  rx={17}
                />
                <text className={styles.labelText} x={area.labelX} y={area.labelY + 31}>
                  {muscle.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

    </div>
  );
}
