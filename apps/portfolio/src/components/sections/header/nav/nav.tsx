"use client"

import { motion, useMotionValue, useSpring, useTransform } from "motion/react"
import { blur, height, translate } from "../anim"
import { useRef, useState, type JSX } from "react"
import { links } from "../links"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

interface NavProps {
  setIsOpen: (active: boolean) => void
}

interface SelectedLinkState {
  isActive: boolean
  index: number
}

export default function Nav({ setIsOpen }: NavProps) {
  const [selectedLink, setSelectedLink] = useState<SelectedLinkState>({
    isActive: false,
    index: -1,
  })

  return (
    <motion.nav
      className="overflow-hidden"
      variants={height}
      initial="initial"
      animate="enter"
      exit="exit"
    >
      <div className="relative mb-3 flex">
        <div className="flex flex-1 flex-col">
          {links.map((link, i) => (
            <NavItem
              key={`${link.title}-${i}`}
              title={link.title}
              href={link.href}
              imgSrc={link.imgSrc}
              isHovered={selectedLink.index === i}
              isDimmed={selectedLink.isActive && selectedLink.index !== i}
              onHover={() => setSelectedLink({ isActive: true, index: i })}
              onLeave={() => setSelectedLink({ isActive: false, index: -1 })}
              onClick={() => setIsOpen(false)}
            />
          ))}
        </div>
      </div>
    </motion.nav>
  )
}

interface NavItemProps {
  title: string
  href: string
  imgSrc: string
  isHovered: boolean
  isDimmed: boolean
  onHover: () => void
  onLeave: () => void
  onClick: () => void
}

function NavItem({
  title,
  href,
  imgSrc,
  isHovered,
  isDimmed,
  onHover,
  onLeave,
  onClick,
}: NavItemProps) {
  const ref = useRef<HTMLDivElement | null>(null)

  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const mouseXSpring = useSpring(x)
  const mouseYSpring = useSpring(y)

  const top = useTransform(mouseYSpring, [0.5, -0.5], ["40%", "60%"])
  const left = useTransform(mouseXSpring, [0.5, -0.5], ["60%", "40%"])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (!ref.current) return

    const rect = ref.current!.getBoundingClientRect()

    const width = rect.width
    const height = rect.height

    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    const xPct = mouseX / width - 0.5
    const yPct = mouseY / height - 0.5

    x.set(xPct)
    y.set(yPct)
  }

  const getChars = (word: string) => {
    const chars: JSX.Element[] = []
    word.split("").forEach((char, i) => {
      chars.push(
        <motion.span
          custom={[i * 0.02, (word.length - i) * 0.01]}
          variants={translate}
          initial="initial"
          animate="enter"
          exit="exit"
          key={char + i}
        >
          {char}
        </motion.span>
      )
    })
    return chars
  }

  return (
    <Link href={href} onClick={onClick} className="block">
      <div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseEnter={onHover}
        onMouseLeave={() => {
          x.set(0)
          y.set(0)
          onLeave()
        }}
        className="relative flex items-center justify-between border-b-2 border-muted py-2 transition-colors duration-500 hover:border-foreground md:py-4"
      >
        <motion.p
          className="relative z-10 m-0 flex overflow-hidden pt-2.5 pr-7.5 text-3xl font-normal tracking-tight uppercase md:pr-[2vw] md:text-[5vw]"
          variants={blur}
          animate={isDimmed ? "open" : "closed"}
        >
          {getChars(title)}
        </motion.p>

        <motion.img
          style={{
            top,
            left,
            translateX: "-10%",
            translateY: "-50%",
          }}
          animate={
            isHovered
              ? { scale: 1, rotate: "12.5deg" }
              : { scale: 0, rotate: "-12.5deg" }
          }
          transition={{ type: "spring" }}
          src={imgSrc}
          className="absolute z-0 h-24 w-32 rounded-lg object-cover shadow-lg md:h-48 md:w-64"
          alt={`Image representing ${title}`}
        />

        <div className="overflow-hidden">
          <motion.div
            animate={
              isHovered ? { x: "0%", opacity: 1 } : { x: "100%", opacity: 0 }
            }
            transition={{ type: "spring" }}
            className="relative z-10 p-4"
          >
            <ArrowRight className="size-8 text-foreground md:size-12" />
          </motion.div>
        </div>
      </div>
    </Link>
  )
}
