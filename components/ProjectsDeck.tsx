'use client';

import React, { useState } from 'react';
import { TECHNICAL_PROJECTS, CREATIVE_PROJECTS, ProjectItem } from '@/lib/projects-data';
import { GraphicDesignModal } from '@/components/GraphicDesignModal';
import { CyberDivider } from '@/components/CyberDivider';
import { cyberAudio } from '@/lib/sounds';
import { ExternalLink, Eye, Gamepad2, Palette, Code2 } from 'lucide-react';
import { GithubIcon } from '@/components/icons/GithubIcon';

export function ProjectsDeck() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [techFilter, setTechFilter] = useState<'all' | 'web' | 'games'>('all');
  const [creativeFilter, setCreativeFilter] = useState<'all' | 'design' | 'art'>('all');

  const filteredTechnical = techFilter === 'all'
    ? TECHNICAL_PROJECTS
    : techFilter === 'web'
    ? TECHNICAL_PROJECTS.filter((p) => p.category === 'web')
    : TECHNICAL_PROJECTS.filter((p) => p.category === 'gamedev' || p.id === 'astar-vs-qlearning');

  const filteredCreative = creativeFilter === 'all'
    ? CREATIVE_PROJECTS
    : CREATIVE_PROJECTS.filter((p) => p.category === creativeFilter);

  const handleTechFilter = (filter: 'all' | 'web' | 'games') => {
    cyberAudio.playModeSwitch();
    setTechFilter(filter);
  };

  const handleCreativeFilter = (filter: 'all' | 'design' | 'art') => {
    cyberAudio.playModeSwitch();
    setCreativeFilter(filter);
  };

  const getBorderAccent = (color: 'yellow' | 'red' | 'white') => {
    switch (color) {
      case 'yellow':
        return 'group-hover:border-[#fcee0a]';
      case 'red':
        return 'group-hover:border-[#ff003c]';
      default:
        return 'group-hover:border-white';
    }
  };

  const getBadgeAccent = (color: 'yellow' | 'red' | 'white') => {
    switch (color) {
      case 'yellow':
        return 'bg-[#fcee0a] text-black';
      case 'red':
        return 'bg-[#ff003c] text-white';
      default:
        return 'bg-white text-black';
    }
  };

  const getBackGlow = (color: 'yellow' | 'red' | 'white') => {
    switch (color) {
      case 'yellow':
        return 'bg-[radial-gradient(ellipse_at_center,rgba(252,238,10,0.42)_0%,rgba(252,238,10,0.12)_55%,transparent_80%)]';
      case 'red':
        return 'bg-[radial-gradient(ellipse_at_center,rgba(255,0,60,0.45)_0%,rgba(255,0,60,0.14)_55%,transparent_80%)]';
      default:
        return 'bg-[radial-gradient(ellipse_at_center,rgba(245,246,250,0.3)_0%,rgba(245,246,250,0.08)_55%,transparent_80%)]';
    }
  };

  // Dedicated Card Renderer for Technical & Engineering Projects (16:9 Widescreen & Telemetry)
  const renderTechnicalCard = (project: ProjectItem, index: number) => (
    <div
      key={project.id}
      onMouseEnter={() => cyberAudio.playHover()}
      className="group relative flex flex-col touch-manipulation"
    >
      {/* Subtle ambient backlight aura behind the card */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-1.5 rounded-lg blur-xl opacity-20 group-hover:opacity-90 transition-all duration-500 ${getBackGlow(
          project.accentColor
        )}`}
      />

      <div
        className={`relative z-10 flex-1 flex flex-col bg-[#0f1016] border border-[#222533] ${getBorderAccent(
          project.accentColor
        )} transition-all duration-300 overflow-hidden clip-cyber-card group-hover:-translate-y-0.5 active:scale-[0.99]`}
      >
        {/* Terminal HUD Header Strip */}
        <div className="px-3.5 py-1.5 bg-[#0b0c12] border-b border-[#222533] flex items-center justify-between text-[11px] font-mono select-none">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#fcee0a] animate-pulse" />
            <span className="text-[#fcee0a] font-bold">SYS//0{index + 1}</span>
          </div>
          <span className="text-[#8a8f9d] truncate text-[10px] uppercase tracking-wider">{project.subtitle}</span>
        </div>

        {/* Card Image Display (16:9 Widescreen for App Previews) */}
        <div 
          className="relative aspect-video w-full overflow-hidden bg-[#06080e] cursor-pointer flex items-center justify-center"
          onClick={() => {
            cyberAudio.playClick();
            setSelectedProject(project);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.image}
            alt={project.title}
            className={`w-full h-full ${
              project.id === 'flag-memory-app'
                ? 'object-contain p-2 max-h-full'
                : 'object-cover'
            } group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f1016] via-transparent to-transparent opacity-75 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span
            className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getBadgeAccent(
              project.accentColor
            )}`}
          >
            {project.category === 'web' ? 'WEB' : 'GAME'}
          </span>
          {project.featured && (
            <span className="px-2 py-0.5 bg-[#060608]/85 text-[#fcee0a] border border-[#fcee0a]/40 text-[10px] font-bold">
              FEATURED
            </span>
          )}
        </div>

        {/* Inspect button overlay */}
        <button
          onMouseEnter={() => cyberAudio.playHover()}
          onClick={(e) => {
            e.stopPropagation();
            cyberAudio.playClick();
            setSelectedProject(project);
          }}
          className="absolute bottom-2.5 right-2.5 px-2.5 py-1 bg-[#060608]/90 text-xs font-bold text-white border border-[#222533] hover:border-[#fcee0a] hover:text-[#fcee0a] transition-all flex items-center gap-1 cursor-pointer min-h-[32px]"
          title="Inspect Details"
        >
          <Eye size={12} />
          <span>VIEW</span>
        </button>
      </div>

      {/* Card Body */}
      <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-[#f5f6fa] group-hover:text-[#fcee0a] transition-colors mb-2">
            {project.title}
          </h3>
          <p className="text-xs text-[#a0a5b5] line-clamp-2 leading-relaxed mb-3 sm:mb-4">
            {project.description}
          </p>
        </div>

        <div>
          {/* Metrics preview */}
          {project.metrics && (
            <div className="grid grid-cols-3 gap-1 py-1.5 sm:py-2 mb-3 border-y border-[#222533]/80 text-center font-mono">
              {project.metrics.map((m, idx) => (
                <div key={idx} className="text-[10px]">
                  <div className="text-[#8a8f9d] truncate text-[9px] sm:text-[10px]">{m.label}</div>
                  <div className="font-bold text-[#f5f6fa] truncate text-[10px] sm:text-[11px]">{m.value}</div>
                </div>
              ))}
            </div>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {project.tags.slice(0, 3).map((tag, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 bg-[#14151f] text-[#c4c8d4] text-[10px] sm:text-[11px] font-mono border border-[#222533]"
              >
                {tag}
              </span>
            ))}
            {project.tags.length > 3 && (
              <span className="px-1 py-0.5 text-[#8a8f9d] text-[10px] font-mono">
                +{project.tags.length - 3}
              </span>
            )}
          </div>

          {/* Actions Footer */}
          <div className="pt-2 border-t border-[#222533] flex items-center justify-between gap-2">
            <button
              onMouseEnter={() => cyberAudio.playHover()}
              onClick={() => {
                cyberAudio.playClick();
                setSelectedProject(project);
              }}
              className="text-xs font-bold text-[#fcee0a] hover:underline flex items-center gap-1 cursor-pointer min-h-[36px]"
            >
              <span>Details</span>
              <span>→</span>
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => cyberAudio.playHover()}
                  onClick={() => cyberAudio.playClick()}
                  className="p-2 sm:p-1.5 bg-[#14151f] text-[#8a8f9d] hover:text-white border border-[#222533] hover:border-[#fcee0a] transition-all min-w-[36px] min-h-[36px] flex items-center justify-center"
                  title="View on GitHub"
                >
                  <GithubIcon size={14} />
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => cyberAudio.playHover()}
                  onClick={() => cyberAudio.playClick()}
                  className={`px-2.5 py-1.5 sm:py-1 bg-[#14151f] ${
                    project.category === 'gamedev'
                      ? 'hover:bg-[#ff003c] hover:border-[#ff003c] text-white'
                      : 'hover:bg-[#fcee0a] hover:border-[#fcee0a] hover:text-black text-[#fcee0a]'
                  } border border-[#222533] transition-all text-[11px] font-bold flex items-center gap-1 font-mono min-h-[36px]`}
                  title={project.category === 'gamedev' ? 'Play on itch.io' : 'Live Demo'}
                >
                  {project.category === 'gamedev' ? (
                    <>
                      <Gamepad2 size={13} />
                      <span>itch.io</span>
                    </>
                  ) : (
                    <>
                      <ExternalLink size={11} />
                      <span>Demo</span>
                    </>
                  )}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );

  // Dedicated Card Renderer for Creative Posters & Digital Art (Uncropped 2-column mobile gallery)
  const renderCreativeCard = (project: ProjectItem) => (
    <div
      key={project.id}
      onMouseEnter={() => cyberAudio.playHover()}
      onClick={() => {
        cyberAudio.playClick();
        setSelectedProject(project);
      }}
      className="group relative flex flex-col cursor-pointer touch-manipulation"
    >
      {/* Subtle ambient backlight aura behind the card */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-1.5 rounded-lg blur-xl opacity-20 group-hover:opacity-90 transition-all duration-500 ${getBackGlow(
          project.accentColor
        )}`}
      />

      <div
        className={`relative z-10 flex-1 flex flex-col bg-[#0f1016] border border-[#222533] ${getBorderAccent(
          project.accentColor
        )} transition-all duration-300 overflow-hidden clip-cyber-card group-hover:-translate-y-0.5 active:scale-[0.98]`}
      >
        {/* Poster / Artwork Display: Square on mobile for natural uncropped poster view */}
        <div className="relative aspect-square sm:aspect-[4/5] md:aspect-square w-full overflow-hidden bg-[#06080e] flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-95 group-hover:opacity-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f1016] via-transparent to-transparent opacity-60 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex items-center gap-1">
          <span
            className={`px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${getBadgeAccent(
              project.accentColor
            )}`}
          >
            {project.category === 'design' ? 'CANVA' : 'ART'}
          </span>
        </div>

        {/* Tap to Inspect icon overlay */}
        <div className="absolute bottom-2 right-2 px-1.5 sm:px-2 py-0.5 bg-[#060608]/85 text-[10px] font-mono text-[#fcee0a] border border-[#fcee0a]/30 flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
          <Eye size={11} />
          <span className="hidden sm:inline">VIEW</span>
        </div>
      </div>

      {/* Card Info Strip */}
      <div className="p-2 sm:p-4 flex-1 flex flex-col justify-between bg-[#0f1016]">
        <div>
          <div className="text-[10px] sm:text-xs text-[#fcee0a] font-mono font-semibold mb-0.5">
            {project.category === 'design' ? 'Canva' : 'Ibis Paint X'}
          </div>
          <h3 className="text-xs sm:text-base font-bold text-[#f5f6fa] group-hover:text-[#fcee0a] transition-colors truncate sm:line-clamp-1 mb-1">
            {project.title}
          </h3>
          <p className="hidden md:block text-xs text-[#a0a5b5] line-clamp-2 leading-relaxed mb-3">
            {project.description}
          </p>
        </div>

        {/* Desktop-only metadata */}
        <div className="hidden md:block">
          <div className="flex flex-wrap gap-1 mb-2.5">
            {(project.category === 'art'
              ? ['Ibis Paint X', 'Digital Art']
              : project.tags.slice(0, 2)
            ).map((tag, idx) => (
              <span
                key={idx}
                className="px-1.5 py-0.5 bg-[#14151f] text-[#c4c8d4] text-[10px] font-mono border border-[#222533]"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="pt-2 border-t border-[#222533] flex items-center justify-between text-xs font-bold text-[#fcee0a]">
            <span>{project.category === 'art' ? 'View Artwork' : 'Details'}</span>
            <span>→</span>
          </div>
        </div>
      </div>
      </div>
    </div>
  );

  return (
    <>
      {/* ======================================================== */}
      {/* PART 1: TECHNICAL & CODE WORKS (WEB APPS & GAMES)         */}
      {/* ======================================================== */}
      <section id="projects" className="py-14 md:py-24 border-b border-[#222533] bg-[#08080a] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8 pb-4 border-b border-[#222533]">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#fcee0a] uppercase tracking-widest mb-1.5">
              <Code2 size={14} />
              <span>01 // TECHNICAL &amp; CODE WORKS</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-tight text-[#f5f6fa]">
              WEB APPS, <span className="text-[#fcee0a]">BIOMETRICS &amp; GAME DEV</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#8a8f9d] mt-1 max-w-xl">
              Front-end applications in React 19 &amp; Next.js 16, 3D WebGL scenes, behavioral biometrics, and published Godot title.
            </p>
          </div>

          {/* Sub-filters for technical work */}
          <div className="flex flex-wrap gap-1.5 sm:gap-2 text-xs font-bold font-mono">
            <button
              onMouseEnter={() => cyberAudio.playHover()}
              onClick={() => handleTechFilter('all')}
              className={`px-3 py-1.5 transition-all border clip-cyber-button cursor-pointer active:scale-95 touch-manipulation ${
                techFilter === 'all'
                  ? 'bg-[#fcee0a] text-black border-[#fcee0a]'
                  : 'bg-[#13141c] text-[#8a8f9d] border-[#222533] hover:text-white'
              }`}
            >
              All Code ({TECHNICAL_PROJECTS.length})
            </button>
            <button
              onMouseEnter={() => cyberAudio.playHover()}
              onClick={() => handleTechFilter('web')}
              className={`px-3 py-1.5 transition-all border clip-cyber-button cursor-pointer active:scale-95 touch-manipulation ${
                techFilter === 'web'
                  ? 'bg-[#fcee0a] text-black border-[#fcee0a]'
                  : 'bg-[#13141c] text-[#8a8f9d] border-[#222533] hover:text-white'
              }`}
            >
              Web &amp; 3D ({TECHNICAL_PROJECTS.filter((p) => p.category === 'web').length})
            </button>
            <button
              onMouseEnter={() => cyberAudio.playHover()}
              onClick={() => handleTechFilter('games')}
              className={`px-3 py-1.5 transition-all border clip-cyber-button cursor-pointer active:scale-95 touch-manipulation ${
                techFilter === 'games'
                  ? 'bg-[#ff003c] text-white border-[#ff003c]'
                  : 'bg-[#13141c] text-[#8a8f9d] border-[#222533] hover:text-white'
              }`}
            >
              AI &amp; Games ({TECHNICAL_PROJECTS.filter((p) => p.category === 'gamedev' || p.id === 'astar-vs-qlearning').length})
            </button>
          </div>
        </div>

          {/* Technical Grid (Responsive 1-col on phone, 2-col on tablet, 3-col on desktop) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredTechnical.map((project, idx) => renderTechnicalCard(project, idx))}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION TRANSITION GAP: PROJECTS -> CREATIVE (OPEN ORBS)  */}
      {/* ======================================================== */}
      <CyberDivider />

      {/* ======================================================== */}
      {/* PART 2: VISUAL DESIGN & DIGITAL ART (CANVA & IBIS PAINT)  */}
      {/* ======================================================== */}
      <section id="creative" className="py-14 md:py-24 border-y border-[#222533] bg-[#08080a] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8 pb-4 border-b border-[#222533]">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#ff003c] uppercase tracking-widest mb-1.5">
              <Palette size={14} />
              <span>02 // VISUAL DESIGN &amp; DIGITAL ART</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-tight text-[#f5f6fa]">
              CANVA GRAPHICS &amp; <span className="text-[#ff003c]">DIGITAL ARTWORKS</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#8a8f9d] mt-1 max-w-xl">
              Posters, editorial typography, and UI onboarding flows in Canva; original digital illustrations and concept art in Ibis Paint X.
            </p>
          </div>

          {/* Sub-filters for creative work */}
          <div className="flex flex-wrap gap-1.5 sm:gap-2 text-xs font-bold font-mono">
            <button
              onMouseEnter={() => cyberAudio.playHover()}
              onClick={() => handleCreativeFilter('all')}
              className={`px-3 py-1.5 transition-all border clip-cyber-button cursor-pointer active:scale-95 touch-manipulation ${
                creativeFilter === 'all'
                  ? 'bg-[#ff003c] text-white border-[#ff003c]'
                  : 'bg-[#13141c] text-[#8a8f9d] border-[#222533] hover:text-white'
              }`}
            >
              All Creative ({CREATIVE_PROJECTS.length})
            </button>
            <button
              onMouseEnter={() => cyberAudio.playHover()}
              onClick={() => handleCreativeFilter('design')}
              className={`px-3 py-1.5 transition-all border clip-cyber-button cursor-pointer active:scale-95 touch-manipulation ${
                creativeFilter === 'design'
                  ? 'bg-[#fcee0a] text-black border-[#fcee0a]'
                  : 'bg-[#13141c] text-[#8a8f9d] border-[#222533] hover:text-white'
              }`}
            >
              Canva Graphics ({CREATIVE_PROJECTS.filter((p) => p.category === 'design').length})
            </button>
            <button
              onMouseEnter={() => cyberAudio.playHover()}
              onClick={() => handleCreativeFilter('art')}
              className={`px-3 py-1.5 transition-all border clip-cyber-button cursor-pointer active:scale-95 touch-manipulation ${
                creativeFilter === 'art'
                  ? 'bg-white text-black border-white'
                  : 'bg-[#13141c] text-[#8a8f9d] border-[#222533] hover:text-white'
              }`}
            >
              Ibis Paint X ({CREATIVE_PROJECTS.filter((p) => p.category === 'art').length})
            </button>
          </div>
        </div>

          {/* Creative Grid: 2-column on mobile (Android friendly, no Instagram scroll!) -> 3-col on desktop */}
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {filteredCreative.map((project) => renderCreativeCard(project))}
          </div>
        </div>
      </section>

      {/* Details Lightbox Modal */}
      <GraphicDesignModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </>
  );
}
