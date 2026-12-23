'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'
import { Layers, ArrowDownRight } from 'lucide-react'
import { Project, FALLBACK_PROJECTS } from '@/data/projects'

function ProjectCard({ project, i }: { project: Project; i: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="group relative w-full"
        >
            <Link href={`/projects/${project.slug}`}>
                <div className="aspect-[16/10] rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden relative glass-panel mb-4 sm:mb-6 border border-white/5 group-hover:border-purple-500/50 transition-colors duration-500">
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020202] to-transparent opacity-60 group-hover:opacity-20 transition-opacity duration-500 z-10" />

                    {project.image ? (
                        <Image
                            src={project.image}
                            alt={project.title}
                            fill
                            className="object-cover opacity-50 group-hover:opacity-80 transition-opacity duration-500 group-hover:scale-105"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-white/5 backdrop-blur-3xl flex items-center justify-center border border-white/10 shadow-[0_0_30px_rgba(255,255,255,0.05)]">
                                <Layers className="w-7 h-7 sm:w-10 sm:h-10 text-white/20 group-hover:text-purple-500 transition-colors duration-500" />
                            </div>
                        </div>
                    )}

                    <div className="absolute top-4 left-4 flex gap-2 z-20">
                        <div className="px-2 sm:px-3 py-1 rounded-full border border-white/10 bg-black/50 backdrop-blur-md text-[7px] sm:text-[8px] uppercase tracking-widest text-gray-400">
                            {project.technologies?.[0] || 'NEXUS_V.01'}
                        </div>
                    </div>
                </div>
            </Link>

            <div className="px-1">
                <div className="flex justify-between items-start gap-2">
                    <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-white italic tracking-tighter group-hover:text-purple-400 transition-colors duration-500 uppercase leading-tight">
                        {project.title}
                    </h3>
                    <ArrowDownRight className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 group-hover:text-purple-500 group-hover:rotate-45 transition-all duration-500 flex-shrink-0 mt-1" />
                </div>
                <p className="text-gray-500 mt-2 sm:mt-3 text-sm sm:text-base font-medium leading-relaxed line-clamp-2">
                    {project.description}
                </p>
            </div>
        </motion.div>
    )
}

export function Projects({ projects }: { projects?: Project[] }) {
    const projectsToRender = projects && projects.length > 0 ? projects : FALLBACK_PROJECTS

    return (
        <section id="works" className="relative bg-black py-16 sm:py-24 lg:py-32 px-4 sm:px-6 lg:px-20">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-wrap justify-between items-baseline gap-2 mb-10 sm:mb-16">
                    <h2 className="text-5xl sm:text-7xl lg:text-[8vw] font-black tracking-tighter text-white/[0.07] uppercase leading-none">
                        Artifacts
                    </h2>
                    <span className="text-xs font-mono text-violet-500 animate-pulse">[ SCANNING_DATA... ]</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-x-10 lg:gap-y-16">
                    {projectsToRender.map((project, i) => (
                        <ProjectCard key={project.id} project={project} i={i} />
                    ))}
                </div>
            </div>
        </section>
    )
}
