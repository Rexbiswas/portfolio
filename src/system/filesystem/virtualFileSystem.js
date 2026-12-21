import { portfolioData } from '../../data/portfolioData';

/**
 * Default Portfolio OS Virtual Filesystem Tree.
 * Completely isolated from the visitor's real operating system.
 */
export const createDefaultVirtualFS = () => ({
  'C:': {
    type: 'dir',
    label: 'Local Disk (C:)',
    children: {
      Users: {
        type: 'dir',
        label: 'Users',
        children: {
          Rishi: {
            type: 'dir',
            label: 'Rishi',
            children: {
              Desktop: { type: 'dir', label: 'Desktop', children: {} },
              Documents: {
                type: 'dir',
                label: 'Documents',
                children: {
                  'Rishi_Biswas_CV.pdf': {
                    type: 'file',
                    appTarget: 'resume',
                    content: `${portfolioData.profile.name} — ${portfolioData.profile.role}\n${portfolioData.professionalSummary}`,
                  },
                  'About_Me.txt': {
                    type: 'file',
                    appTarget: 'aboutMe',
                    content: portfolioData.professionalSummary,
                  },
                  'Projects_Overview.md': {
                    type: 'file',
                    content: portfolioData.projects.map((p) => `# ${p.title}\n${p.desc}\nStack: ${p.stack.join(', ')}`).join('\n\n'),
                  },
                  'Projects.json': {
                    type: 'file',
                    content: JSON.stringify(portfolioData.projects, null, 2),
                  },
                  'Skills.json': {
                    type: 'file',
                    content: JSON.stringify(portfolioData.technicalSkills, null, 2),
                  },
                  'Experience.json': {
                    type: 'file',
                    content: JSON.stringify(portfolioData.experience, null, 2),
                  },
                  'Education.json': {
                    type: 'file',
                    content: JSON.stringify(portfolioData.education, null, 2),
                  },
                  'Contact.vcf': {
                    type: 'file',
                    appTarget: 'contact',
                    content: `BEGIN:VCARD\nFN:${portfolioData.profile.name}\nTITLE:${portfolioData.profile.role}\nEMAIL:${portfolioData.profile.email}\nTEL:${portfolioData.profile.phone}\nURL:${portfolioData.profile.portfolio}\nEND:VCARD`,
                  },
                },
              },
              Downloads: { type: 'dir', label: 'Downloads', children: {} },
              Pictures: {
                type: 'dir',
                label: 'Pictures',
                children: {
                  'rishi_biswas_full_stack.jpg': {
                    type: 'file',
                    isImage: true,
                    content: portfolioData.profile.avatar,
                  },
                },
              },
              Skills: {
                type: 'dir',
                label: 'Skills',
                isSkills: true,
                children: {
                  'Frontend_Skills.txt': {
                    type: 'file',
                    content: portfolioData.technicalSkills.find((s) => s.id === 'frontend')?.items.join(', ') || '',
                  },
                  'Backend_Skills.txt': {
                    type: 'file',
                    content: portfolioData.technicalSkills.find((s) => s.id === 'backend')?.items.join(', ') || '',
                  },
                  'Database_Skills.txt': {
                    type: 'file',
                    content: portfolioData.technicalSkills.find((s) => s.id === 'databases')?.items.join(', ') || '',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  'F:': {
    type: 'dir',
    label: 'New Volume (F:)',
    children: {
      Backup: { type: 'dir', label: 'Backup', children: {} },
    },
  },
});
