import { m } from 'framer-motion'

const variants = {
  initial: { y: 8 },
  enter:   { y: 0, transition: { duration: 0.28, ease: [0.25, 0.1, 0.25, 1] } },
}

export default function PageTransition({ children }) {
  return (
    <m.div
      variants={variants}
      initial="initial"
      animate="enter"
    >
      {children}
    </m.div>
  )
}
