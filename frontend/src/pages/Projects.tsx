import React from "react";
import { projectsData } from "../data/projectsData";
import ProjectCard from "../components/projects/ProjectCard";

const Projects: React.FC = () => {
  return (
    <div className="text-text dark:text-dark-text">
      <div className="container mx-auto px-4 py-16">
        <h1 className="font-display text-4xl md:text-6xl font-bold text-center text-accent dark:text-dark-accent relative overflow-hidden">
          <span className="block animate-text-slide motion-reduce:animate-none">My Projects</span>
        </h1>

        <div className="grid gap-8 mt-16 mx-auto max-w-6xl sm:grid-cols-2 lg:grid-cols-3">
          {projectsData.map((project) => (
            <ProjectCard key={project.title} {...project} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Projects;
