"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, utils } from "animejs";
import "./grid-hover.css";

const CELL = 15;
const KEEP = 4; // cursor cell + last 3 cells stay at scale 1
const IDLE = 100; // ms before held cells shrink
const COLORS = [
	"#9f51fa",
	"#ff4ac0",
	"#6b7bef",
	"#23ea57",
	"#3094ff",
	"#b85b06",
	"#23b1ae",
];

// all [col, row] cells on the line from a to b (Bresenham)
const line = ([x0, y0]: number[], [x1, y1]: number[]) => {
	const pts: number[][] = [];
	const dx = Math.abs(x1 - x0),
		dy = Math.abs(y1 - y0);
	const sx = x0 < x1 ? 1 : -1,
		sy = y0 < y1 ? 1 : -1;
	let err = dx - dy;
	while (true) {
		pts.push([x0, y0]);
		if (x0 === x1 && y0 === y1) break;
		const e2 = 2 * err;
		if (e2 > -dy) {
			err -= dy;
			x0 += sx;
		}
		if (e2 < dx) {
			err += dx;
			y0 += sy;
		}
	}
	return pts;
};

type Props = {
	children?: ReactNode;
	className?: string;
};

const GridHover = ({ children, className = "" }: Props) => {
	const [size, setSize] = useState({ cols: 0, rows: 0 });
	const root = useRef<HTMLDivElement>(null);
	const container = useRef<HTMLDivElement>(null);
	const cols = useRef(1);
	const last = useRef<number[] | null>(null);
	const trail = useRef<number[]>([]);
	const step = useRef(0);
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	const anims = useRef<Record<number, { cancel: () => void }>>({});

	// size the grid to the parent, not the window
	useEffect(() => {
		const el = root.current!;
		const update = () => {
			cols.current = Math.max(1, Math.floor(el.clientWidth / CELL));
			setSize({
				cols: cols.current,
				rows: Math.ceil(el.clientHeight / CELL),
			});
		};
		update();
		const ro = new ResizeObserver(update);
		ro.observe(el);
		return () => {
			ro.disconnect();
			clearTimeout(timer.current);
		};
	}, []);

	const getFill = (i: number) =>
		container.current?.children[i]?.firstElementChild as
			| HTMLElement
			| undefined;

	const fill = (i: number) => {
		const el = getFill(i);
		if (!el) return;
		anims.current[i]?.cancel();
		el.style.backgroundColor = COLORS[step.current++ % COLORS.length];
		utils.set(el, { scale: 1 });
	};

	const release = (i: number, delay = 0) => {
		const el = getFill(i);
		if (!el) return;
		anims.current[i]?.cancel();
		anims.current[i] = animate(el, {
			scale: [1, 0],
			duration: 500,
			delay,
			ease: "outQuad",
		});
	};

	const idx = ([c, r]: number[]) => r * cols.current + c;

	const releaseAll = () => {
		trail.current.forEach((i, n) => release(i, n * 30));
		trail.current = [];
	};

	const handleMove = (e: React.MouseEvent) => {
		const rect = container.current!.getBoundingClientRect();
		const col = Math.min(
			Math.max(Math.floor((e.clientX - rect.left) / CELL), 0),
			cols.current - 1,
		);
		const row = Math.min(
			Math.max(Math.floor((e.clientY - rect.top) / CELL), 0),
			size.rows - 1,
		);
		const cur = [col, row];
		const prev = last.current;

		if (prev && prev[0] === col && prev[1] === row) return;

		const path = prev ? line(prev, cur).slice(1) : [cur];

		path.forEach((p) => {
			const i = idx(p);
			trail.current = trail.current.filter((t) => t !== i);
			fill(i);
			trail.current.push(i);
		});

		const dropped = trail.current.splice(
			0,
			Math.max(0, trail.current.length - KEEP),
		);
		dropped.forEach((i, n) => release(i, n * 30));

		last.current = cur;

		clearTimeout(timer.current);
		timer.current = setTimeout(() => {
			releaseAll();
			last.current = null;
		}, IDLE);
	};

	const handleLeave = () => {
		clearTimeout(timer.current);
		releaseAll();
		last.current = null;
	};

	return (
		<div
			ref={root}
			className={`grid-hover ${className}`}
			onMouseMove={handleMove}
			onMouseLeave={handleLeave}
		>
			<div
				ref={container}
				className="grid-hover-container"
				style={{
					gridTemplateColumns: `repeat(${size.cols}, ${CELL}px)`,
					gridAutoRows: `${CELL}px`,
				}}
			>
				{Array.from({ length: size.cols * size.rows }).map((_, i) => (
					<div key={i} className="grid-cell">
						<div className="grid-fill" />
					</div>
				))}
			</div>

			<div className="grid-hover-content">{children}</div>
		</div>
	);
};

export default GridHover;
