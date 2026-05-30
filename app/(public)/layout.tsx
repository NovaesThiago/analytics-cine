// app/(public)/layout.tsx — grupo público (landing + login), sem o Header do painel.
export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="flex-1 flex flex-col">{children}</div>;
}
