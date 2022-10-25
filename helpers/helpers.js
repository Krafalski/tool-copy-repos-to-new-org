// Node File Sync for interacting with files
import fs from "node:fs";
// Node Utilities, for console logging deeper into arrays/objects
import util from "node:util";
// convert yaml into JSON
import * as converter from "js-yaml";

const fromFile = await loadYMLasJSON("fundamentals");

// Load the questions into this file and convert to JSON so that the data is usable
function loadYMLasJSON(fileName) {
  try {
    // TODO CHANGE BACK TO ./ from ../
    const prompts = converter.load(
      fs.readFileSync(`./${fileName}.yml`, "utf8")
    );
    // View data as JSON
    // console.log(util.inspect([prompts, { depth: 5, color: true }]));
    return prompts;
  } catch (error) {
    return error;
  }
}

const fromGithub = [
  "assessment-final-fundamentals",
  "assessment-final-retake-fundamentals",
  "assessment-mid-fundamentals",
  "lab-accumulator-pattern",
  "lab-git",
  "lab-github",
  "lab-intro-to-command-line",
  "lab-markdown",
  "lab-reference-types",
  "project-dinosaur-museum",
  "project-skill-sharpening",
];

// Need to take course data and just create lab names out of paths
// To be used for comparison/checking
function reshapeCourseDetailsYML(details) {
  const repoNames = [];
  for (let s in details.sequence) {
    const lessons = details.sequence[s];
    for (let lesson of lessons) {
      if (lesson.activity === "repository") {
        if (lesson.kind === "lesson") {
          repoNames.push(`lab-` + lesson.pursuit_path);
        } else if (lesson.kind === "assessment") {
          repoNames.push(`assessment-` + lesson.pursuit_path);
        } else if (lesson.kind === "project")
          repoNames.push(`project-` + lesson.pursuit_path);
      }
    }
  }
  return repoNames;
}

reshapeCourseDetailsYML(fromFile);

// Check which labs match Canvas resoucre and GitHub
// Show list of things that don't exist on Canvas (ie a retake)
// Show list of things that don't exist on GitHUb (probably should update the Canvas file)
// Show list of matches to allow user to verify
function resourceMatching(canvasCourse = [], githubRepos = []) {
  // sort is not needed, but useful for debugging and comparing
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

// console.log(resourceMatching(fromFile, fromGithub))

// Try to provide order to the lists
export default function sortDescending(array) {
  return array.sort((a, b) => {
    if (a.toLowerCase() < b.toLowerCase()) return 1;
    if (a.toLowerCase() > b.toLowerCase()) return -1;
    return 0;
  });
}

export { loadYMLasJSON, sortDescending, resourceMatching };
