import { m } from 'framer-motion'
import { Code2, ExternalLink, Github } from 'lucide-react'

const STATUS_COLORS = {
  'Published':    'text-emerald-400 bg-emerald-900/20 border-emerald-700/30',
  'Accepted':     'text-sky-400 bg-sky-900/20 border-sky-700/30',
  'Under Review': 'text-amber-400 bg-amber-900/20 border-amber-700/30',
  'Planned':      'text-violet-400 bg-violet-900/20 border-violet-700/30',
  'Research':     'text-violet-400 bg-violet-900/20 border-violet-700/30',
  'Open Source':  'text-parchment-300 bg-parchment-400/5 border-parchment-400/25',
}

export default function ProjectCard({ project, onClick }) {
  return (
    <m.article
      whileHover={{
        y: -5,
        boxShadow: '0 12px 40px rgba(232,169,0,0.08)',
        borderColor: 'rgba(232,169,0,0.3)',
      }}
      transition={{ duration: 0.2 }}
      className="glass-card p-6 cursor-pointer group relative overflow-hidden h-full flex flex-col focus-within:border-gold-500/50"
    >
      {/* Hover glow accent */}
      <div
        className="absolute top-0 right-0 w-28 h-28 bg-gold-500/5 rounded-full -translate-y-14 translate-x-14 group-hover:scale-[2.5] transition-transform duration-500 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative flex flex-col flex-1">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-4">
          <div className="w-9 h-9 border border-gold-500/20 bg-gold-500/5 flex items-center justify-center group-hover:border-gold-500/50 transition-colors flex-shrink-0">
            <Code2 size={15} className="text-gold-400/75 group-hover:text-gold-400 transition-colors" aria-hidden="true" />
          </div>
          <span className={`font-mono text-xs px-2 py-0.5 border rounded-sm flex-shrink-0 ${STATUS_COLORS[project.status] || 'text-parchment-300 border-parchment-400/20'}`}>
            {project.status}
          </span>
        </div>

        {/* Title — stretched button covers card without nesting interactive elements */}
        <h3 className="font-display text-xl text-parchment-100 mb-2 leading-snug group-hover:text-gold-200 transition-colors">
          <button
            type="button"
            onClick={onClick}
            aria-label={`View details for ${project.title}`}
            className="text-left hover:text-gold-200 transition-colors after:content-[''] after:absolute after:inset-0 focus-visible:outline-none"
          >
            {project.title}
          </button>
        </h3>

        {/* Description */}
        <p className="font-body text-sm text-parchment-300 leading-relaxed mb-4 flex-1 line-clamp-3">
          {project.description}
        </p>

        {/* Machine-readable context for search bots and screen readers */}
        {(project.problem || project.approach) && (
          <div className="sr-only">
            {project.problem && <p>Problem: {project.problem}</p>}
            {project.approach && <p>Technical Approach: {project.approach}</p>}
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {project.tags.map((tag) => (
            <span key={tag} className="tag-badge">{tag}</span>
          ))}
        </div>

        {/* Tech stack */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {project.technologies.slice(0, 4).map((tech) => (
            <span key={tech} className="font-mono text-xs text-parchment-300/80 border border-parchment-400/15 px-1.5 py-0.5 rounded-sm">
              {tech}
            </span>
          ))}
          {project.technologies.length > 4 && (
            <span className="font-mono text-xs text-parchment-400/70">+{project.technologies.length - 4}</span>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-noir-600/50">
          <div className="flex gap-3 relative z-10">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`GitHub repository for ${project.title} (opens in new tab)`}
                onClick={(e) => e.stopPropagation()}
                className="text-parchment-400 hover:text-gold-400 transition-colors p-1 min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <Github size={14} aria-hidden="true" />
              </a>
            )}
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Live demo for ${project.title} (opens in new tab)`}
                onClick={(e) => e.stopPropagation()}
                className="text-parchment-400 hover:text-gold-400 transition-colors p-1 min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            )}
          </div>
          <span className="font-mono text-xs text-gold-400/75 group-hover:text-gold-400 transition-colors" aria-hidden="true">
            Details →
          </span>
        </div>
      </div>
    </m.article>
  )
}
