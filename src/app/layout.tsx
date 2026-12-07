import type { Metadata } from "next";
import "./globals.scss";

export const metadata: Metadata = {
	title: "Buggy UI",
	description: "Buggy UI is a library used for my personal projects",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
