// every page already rises in on its own (anim-rise), so this only gives the
// route a wrapper. it used to run a second framer-motion fade on top.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="w-full flex-1 flex flex-col">{children}</div>;
}
