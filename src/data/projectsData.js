import { portfolioData } from './portfolioData';

export const projectsData = {
  selected: portfolioData.projects,
  additional: portfolioData.additionalProjects,
  all: [...portfolioData.projects, ...portfolioData.additionalProjects],
};
