// Command-line interactivity
import inquirer from "inquirer";
// helper functions
import { sortDescending } from "../helpers/helpers.js";
// must include .js extension or else error module not found
// api calls

////////////////////////////////////////
// Distinguish what console.logs should appear on command line
const inform = console.log;
////////////////////////////////////////

// Confirm functions should return a boolean
// Select functions should return an array
// There may be a log that clarifies the selection for the prompt
// But I am not sure if this is the right place, or if those logs should exist in the walkthrough

// Consolidate and reuse error messages from prompts
async function logErrors(error) {
  if (error.isTtyError) {
    // Prompt couldn't be rendered in the current environment
    console.log("env error");
  } else {
    // Something else went wrong
    console.log(
      "check that prompt is in the format of an array of objects, the objects need at least three keys `name`, `type`,  `message`"
    );
    console.log("other", error);
  }
  return;
}

// Confirm that the correct user is logged in
// If this fails, the PAT (Personal Access Token) may be expired and
// a new one should be generated
// Or the user has multiple GitHub accounts and is using the wrong PAT
async function confirmLogin(isLoggedIn) {
  return await inquirer
    .prompt([
      {
        message: "Is this the correct login username for GitHub?",
        name: "confirmedLogin",
        type: "confirm",
      },
    ])
    .then((answers) => {
      // Type confirm returns a boolean
      if (answers.confirmedLogin) {
        return answers.confirmedLogin;
      } else {
        inform("Please set up the correct credentials.");
        return answers.confirmedLogin;
      }
    })
    .catch(logErrors);
}

// There are two things you can do in this app
// Fork the content repository
// Copy the template repositories
// This lets you choose if you want to make templates
// I want to update the flow in the walk-through
async function confirmTemplateCopyContent(unit) {
  return await inquirer
    .prompt([
      {
        message: `Do you want to make template repositories copies for ${unit}?`,
        name: "confirmCorrectRepo",
        type: "confirm",
      },
    ])
    .then((answers) => {
      // Type confirm returns a boolean
      return answers.confirmCorrectRepo;
    })
    .catch(logErrors);
}

// This lets you choose if you want to make a fork of the content repository
// I want to update the flow in the walkthrough
async function confirmForkContent(unit) {
  return await inquirer
    .prompt([
      {
        message: `Do you want to fork the content repository for ${unit}?`,
        name: "confirmCorrectRepo",
        type: "confirm",
        default: false,
      },
    ])
    .then((answers) => {
      // Type confirm returns a boolean
      return answers.confirmCorrectRepo;
    })
    .catch(logErrors);
}

async function confirmForkDotGithub() {
  return await inquirer
    .prompt([
      {
        message: `Do you want to fork the .github repository?`,
        name: "confirmFork",
        type: "confirm",
        default: false,
      },
    ])
    .then((answers) => {
      // Type confirm returns a boolean
      return answers.confirmFork;
    })
    .catch(logErrors);
}

// From the Pursuit GitHub enterprise accounts there are many orgs
// This will allow the user to select the correct org to send copies
async function selectClassOrg(baseOrgName, orgDetails) {
  // Remove option to try to copy from the main org into itself
  // TODO: This is not working as intended. `baseOrgName` is a string, therefore `baseOrgName.name` is always returning `undefined`.
  let orgs = orgDetails.filter((name) => name !== baseOrgName.name);

  // `orgs` are objects that have name and path URL of the organization.
  // For this function, only the names are needed.
  let orgNames = orgs.map((org) => org.name);
  // Always see the same order of orgs
  orgs = sortDescending(orgNames);

  const none = "The org is not listed";

  return await inquirer
    .prompt([
      {
        message: "Select the org to send copies",
        name: "selectedOrg",
        type: "list",
        choices: [...orgs, none],
      },
    ])
    .then((answers) => {
      if (answers.selectedOrg === none) {
        inform(
          "Please go to GitHub and confirm that the org exists and you have the correct level of access."
        );
        return false;
      } else {
        return orgDetails.find((org) => org.name === answers.selectedOrg);
      }
    })
    .catch(logErrors);
}

// The template repository uses topics to associate the course unit for each repository.
// If a repository exists but is not appearing here, check that the topic has been added correctly.
// This list comes from the top of the `index.js` file.
async function selectUnit(units) {
  const none = "Something else";
  return await inquirer
    .prompt([
      {
        message: "Select the unit to copy",
        name: "selectedUnit",
        type: "list",
        choices: [...units, none],
      },
    ])
    .then(async (answers) => {
      if (answers.selectedUnit === none) {
        inform("OK, you can enter the topic/unit in the next step.");
        return await selectCustomUnit();
      } else {
        return answers.selectedUnit;
      }
    })
    .catch(logErrors);
}

// If there is another topic instead of one from the list
// this is the prompt to input a custom topic
async function selectCustomUnit() {
  return await inquirer
    .prompt([
      {
        message: "Enter the topic/unit to copy",
        name: "selectedTopic",
        type: "input",
      },
    ])
    .then((answers) => {
      return answers.selectedTopic;
    })
    .catch(logErrors);
}

// Select the repositories to copy
async function selectRepos(repos) {
  return await inquirer
    .prompt([
      {
        message: "Select the repos to copy",
        name: "selectedRepos",
        type: "checkbox",
        choices: repos,
      },
    ])
    .then((answers) => {
      return answers.selectedRepos;
    })
    .catch(logErrors);
}

// Right before any POST/PUT option, there should be one final prompt
// to confirm the user wants to proceed with the action
async function askProceed() {
  return await inquirer
    .prompt([
      {
        message: "Do you wish to proceed?",
        name: "proceed",
        type: "confirm",
      },
    ])
    .then((answers) => {
      return answers.proceed;
    })
    .catch(logErrors);
}

async function selectMenuOption(options) {
  return await inquirer
    .prompt([
      {
        message: "Select what you want to do",
        name: "action",
        type: "list",
        choices: [...options, "exit"],
      },
    ])
    .then((answers) => {
      if (answers.action === "exit") {
        return false;
      } else {
        return answers.action;
      }
    })
    .catch(logErrors);
}

export {
  confirmForkDotGithub,
  confirmForkContent,
  confirmTemplateCopyContent,
  confirmLogin,
  selectMenuOption,
  selectClassOrg,
  selectCustomUnit,
  selectUnit,
  selectRepos,
  askProceed,
};
