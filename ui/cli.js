// Command-line interactivity
import inquirer from "inquirer";
// helper functions
import { sortDescending } from "../helpers/helpers.js";
// must inlcude .js extension or else error module not found
// api calls

////////////////////////////////////////
// Distinguish what console.logs should appear on command line
const inform = console.log;
////////////////////////////////////////

async function confirmLogin(isLoggedIn) {
  if (isLoggedIn) {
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
          return false;
        }
      })
      .catch((error) => {
        if (error.isTtyError) {
          console.log("env error");
          // Prompt couldn't be rendered in the current environment
        } else {
          // Something else went wrong
          console.log(
            "check that prompt is in the format of an array of objects, the objects need at least three keys `name`, `type`,  `message`"
          );
          console.log("other", error);
        }
      });
  } else {
    console.log("BAD");
  }
}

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
    .catch((error) => {
      if (error.isTtyError) {
        console.log("env error");
        // Prompt couldn't be rendered in the current environment
      } else {
        // Something else went wrong
        console.log(
          "check that prompt is in the format of an array of objects, the objects need at least three keys `name`, `type`,  `message`"
        );
        console.log("other", error);
      }
    });
}
async function confirmForkContent(unit) {
  return await inquirer
    .prompt([
      {
        message: `Do you want to fork the content repository for ${unit}?`,
        name: "confirmCorrectRepo",
        type: "confirm",
      },
    ])
    .then((answers) => {
      // Type confirm returns a boolean
      return answers.confirmCorrectRepo;
    })
    .catch((error) => {
      if (error.isTtyError) {
        console.log("env error");
        // Prompt couldn't be rendered in the current environment
      } else {
        // Something else went wrong
        console.log(
          "check that prompt is in the format of an array of objects, the objects need at least three keys `name`, `type`,  `message`"
        );
        console.log("other", error);
      }
    });
}

async function selectOrg(baseOrgName, orgDetails) {
  // Remove option to try to copy from the main org into itself
  let orgs = orgDetails.filter((name) => name !== baseOrgName.name);
  let orgNames = orgs.map((org) => org.name);
  orgs = sortDescending(orgNames);
  return await inquirer
    .prompt([
      {
        message: "Select the org to send copies",
        name: "selectedOrg",
        type: "list",
        choices: [...orgs, "The org is not listed"],
      },
    ])
    .then((answers) => {
      if (answers.selectedOrg === "The org is not listed") {
        inform(
          "Please go to GitHub and confirm that the org exists and you have the correct level of access."
        );
        return false;
      } else {
        return orgDetails.find((org) => org.name === answers.selectedOrg);
      }
    })
    .catch((error) => {
      if (error.isTtyError) {
        console.log("env error");
        // Prompt couldn't be rendered in the current environment
      } else {
        // Something else went wrong
        console.log(
          "check that prompt is in the format of an array of objects, the objects need at least three keys `name`, `type`,  `message`"
        );
        console.log("other", error);
      }
    });
}

async function selectUnit(units) {
  return await inquirer
    .prompt([
      {
        message: "Select the unit to copy",
        name: "selectedUnit",
        type: "list",
        choices: [...units, "Something else"],
      },
    ])
    .then((answers) => {
      if (answers.selectedUnit === "Something else") {
        inform("OK, you can enter the topic/unit in the next step.");
        return false;
      } else {
        return answers.selectedUnit;
      }
    })
    .catch((error) => {
      if (error.isTtyError) {
        // Prompt couldn't be rendered in the current environment
        console.log("env error");
      } else {
        // Something else went wrong
        console.log(
          "Check that prompt is in the format of an array of objects, the objects need at least three keys `name`, `type`,  `message`"
        );
        console.log("other", error);
      }
    });
}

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
    .catch((error) => {
      if (error.isTtyError) {
        // Prompt couldn't be rendered in the current environment
        console.log("env error");
      } else {
        // Something else went wrong
        console.log(
          "Check that prompt is in the format of an array of objects, the objects need at least three keys `name`, `type`,  `message`"
        );
        console.log("other", error);
      }
    });
}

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
    .catch((error) => {
      if (error.isTtyError) {
        // Prompt couldn't be rendered in the current environment
        console.log("env error");
      } else {
        // Something else went wrong
        console.log(
          "Check that prompt is in the format of an array of objects, the objects need at least three keys `name`, `type`,  `message`"
        );
        console.log("other", error);
      }
    });
}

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
    .catch((error) => {
      if (error.isTtyError) {
        // Prompt couldn't be rendered in the current environment
        console.log("env error");
      } else {
        // Something else went wrong
        console.log(
          "Check that prompt is in the format of an array of objects, the objects need at least three keys `name`, `type`,  `message`"
        );
        console.log("other", error);
      }
    });
}

export {
  confirmForkContent,
  confirmTemplateCopyContent,
  confirmLogin,
  selectOrg,
  selectCustomUnit,
  selectUnit,
  selectRepos,
  askProceed,
};
