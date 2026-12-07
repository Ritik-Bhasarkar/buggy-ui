import GridHover from "@/components/grid-hover/grid-hover";
import "./page.scss";

export default function Home() {
	return (
		<div className="page">
			<div style={{ width: "100vw", height: "100vh" }}>
				<GridHover></GridHover>
			</div>
		</div>
	);
}
