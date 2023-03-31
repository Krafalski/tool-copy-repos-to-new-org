////////////////////////////////////////
// Hard-coded values
////////////////////////////////////////
// Where repositories will be copied from:
const enterprise = "pursuit";
const baseOrgURL = "pursuit-curriculum";
const baseOrgName = "Pursuit Curriculum";
const dotGitHub = "template-.github";
// The names must match the repository topics set in aforementioned GitHub repositories exactly
const units = [
  "fundamentals",
  "front-end-web-development",
  "react",
  "full-stack-web-development",
  "dsa",
  "capstone",
];

const menuOptions = [
  "Copy lab/project/assessment template repositories for a unit",
  "Fork content repository for a unit",
  // "Fork a guide repository",
  "Fork .github template repository for new class",
  "Select a new unit",
  "Select a new Org (new class)",
];
////////////////////////////////////////
// End Hard-coded values
////////////////////////////////////////

////////////////////////////////////////
// Distinguish what console.logs should appear on command line
const inform = console.log;
////////////////////////////////////////

import {
  confirmLogin,
  selectMenuOption,
  selectUnit,
  selectClassOrg,
} from "./ui/cli.js";
import getOrgNames from "./api/getOrgs.js";
import loginCheck from "./api/loginCheck.js";
import copyTemplates from "./tasks/copyTemplates.js";
import forkContentRepository from "./tasks/forkContentRepository.js";
import forkDotGithubRepository from "./tasks/forkDotGithubRepository.js";
import forkGuideRepositories from "./tasks/forkGuideRepositories.js";

async function getStarted() {
  inform("Welcome! You can use <control> + c to cancel at any time");

  // Check for correct login
  const isUserLoggedIn = await loginCheck();
  // Octokit does auth/permissions under the hood
  // The correct user and credentials must be set before proceeding
  if (!isUserLoggedIn) {
    inform("Bye");
    // return is the express ticket out of the walk-through function
    return;
  }

  inform(`You're logged in as:`, isUserLoggedIn);
  // functions starting with confirm utilize inquirer
  const correctUserName = await confirmLogin(isUserLoggedIn);

  if (!correctUserName) {
    inform("Bye");
    return;
  } else {
    menu();
  }
}

async function menu(selectedUnit = "", selectedClassOrg = "") {
  // Get a list of available orgs
  const orgs = await getOrgNames(enterprise, baseOrgName);

  // Check if a class org has already been selected, if not, allow selection
  if (!selectedClassOrg) {
    // Available orgs will be pulled by fetch request
    selectedClassOrg = await selectClassOrg(baseOrgName, orgs);
  }
  // Allow user to choose what to do next, list is available above in the
  // menuOptions array
  const choice = await selectMenuOption(menuOptions);
  // Allow exit out of the program
  if (!choice) {
    return;
  }
  // Use choice to determine next actions
  switch (choice) {
    case "Copy lab/project/assessment template repositories for a unit":
      // Check if a unit has already been selected, if not, allow selection
      if (!selectedUnit) {
        // units hard-coded in this file
        selectedUnit = await selectUnit(units);
      }
      inform(
        "Next, you will be guided to make template repositories for labs, projects, practice, and assessments"
      );
      await copyTemplates(
        baseOrgURL,
        selectedUnit,
        selectedClassOrg,
        "config.yaml"
      );

      break;
    case "Fork content repository for a unit":
      // Check if a unit has already been selected, if not, allow selection
      if (!selectedUnit) {
        // units hard-coded in this file
        selectedUnit = await selectUnit(units);
      }
      inform(
        `Next, you will be guided to make fork of the ${selectedUnit} content repository`
      );
      await forkContentRepository(baseOrgURL, selectedUnit, selectedClassOrg);
      break;
    // No longer needed - guide repositories will be in a central repo, rather than copied
    // case "Fork a guide repository":
    //   inform(`Next, you will be guided to make fork(s) of guide repositories`);
    //   await forkGuideRepositories(baseOrgURL, selectedClassOrg);
    //   break;
    case "Fork .github template repository for new class":
      await forkDotGithubRepository(baseOrgURL, selectedClassOrg, dotGitHub);
      break;
    case "Select a new unit":
      selectedUnit = await selectUnit(units);
      break;
    case "Select a new Org (new class)":
      selectedClassOrg = await selectClassOrg(baseOrgName, orgs);
      break;
    default:
      inform("There was an error selecting an option");
  }
  // Allow exit out of the program
  if (choice === "exit") {
    return;
  } else {
    // Or allow user to go through menu options again
    menu(selectedUnit, selectedClassOrg);
  }
}

getStarted();
