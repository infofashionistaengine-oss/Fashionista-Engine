/** Next.js mounts this again on every page change, so each page fades in */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-fade">{children}</div>;
}
