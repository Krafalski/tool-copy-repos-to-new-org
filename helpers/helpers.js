// Node File Sync for interacting with files
import fs from "node:fs";
// Node Utilities, for console logging deeper into arrays/objects
import util from "node:util";
// convert yaml into JSON
import * as converter from "js-yaml";

// Convert YAML files to JSON
function loadYAMLasJSON(file) {
  try {
    const data = converter.load(file, "utf8");
    // View data as JSON
    // console.log(util.inspect([prompts, { depth: 5, color: true }]));
    return data;
  } catch (error) {
    return error;
  }
}

// Need to take course data and just create lab names out of paths
// To be used for comparison/checking
function reshapeCourseDetailsYML(details) {
  const repoNames = [];
  // details.sequence comes from the yaml file
  for (let s in details.sequence) {
    const lessons = details.sequence[s];
    for (let lesson of lessons) {
      if (lesson.activity === "repository") {
        // All lessons should have a lab
        // The naming convention is different for lesson/labs
        if (lesson.kind === "lesson") {
          repoNames.push(`lab-` + lesson.pursuit_path);
        } else if (lesson.kind === "project") {
          repoNames.push(lesson.pursuit_path);
        } else if (lesson.kind === "assessment") {
          repoNames.push(lesson.pursuit_path);
        } else {
          // All other repositories should have a matching name with what they are
          repoNames.push(`${lesson.kind}-${lesson.pursuit_path}`);
        }
      }
    }
  }
  return repoNames;
}

// Check which labs match Canvas resoucre and GitHub
// Show list of things that don't exist on Canvas (ie a retake)
// Show list of things that don't exist on GitHUb (probably should update the Canvas file)
// Show list of matches to allow user to verify
function resourceMatching(canvasCourse = [], githubRepos = []) {
  // sort is not needed, but useful for repeated debugging and comparing
  canvasCourse = reshapeCourseDetailsYML(canvasCourse).sort();
  githubRepos.sort();
  const matches = canvasCourse.filter((element) => {
    return githubRepos.includes(element);
  });
  const doesNotExistGitHub = canvasCourse.filter((element) => {
    return !githubRepos.includes(element);
  });
  const doesNotExistCanvas = githubRepos.filter((element) => {
    return !canvasCourse.includes(element);
  });
  return {
    matches,
    doesNotExistGitHub,
    doesNotExistCanvas,
  };
}

// Try to provide order to the lists
export default function sortDescending(array) {
  return array.sort((a, b) => {
    if (a.toLowerCase() < b.toLowerCase()) return 1;
    if (a.toLowerCase() > b.toLowerCase()) return -1;
    return 0;
  });
}

export { loadYAMLasJSON, sortDescending, resourceMatching };
