////////////////////////////////////////
// Hard-coded values
////////////////////////////////////////
// Where repositories will be copied from:
const enterprise = "pursuit";
const baseOrgURL = "pursuit-curriculum";
const baseOrgName = "Pursuit Curriculum";
// The names must match the repository topics set in aformentioned GitHub repositories exactly
const units = [
  "fundamentals",
  "front-end-web-development",
  "react",
  "full-stack-web-development",
  "dsa",
  "capstone",
];
////////////////////////////////////////
// End Hard-coded values
////////////////////////////////////////
import {
  askProceed,
  confirmForkContent,
  confirmLogin,
  confirmTemplateCopyContent,
  selectOrg,
  selectCustomUnit,
  selectUnit,
  selectRepos,
} from "./ui/cli.js";
import copyReposToNewClass from "./api/copyReposToNewOrg.js";
import forkContentRepoToNewClass from "./api/forkContentRepository.js";
import getConfigByUnit from "./api/getUnitYML.js";
import getContentRepo from "./api/getContentRepo.js";
import getReposByTopic from "./api/getReposByTopic.js";
import loginCheck from "./api/loginCheck.js";
import getOrgNames from "./api/getOrgs.js";

import { loadYAMLasJSON, resourceMatching } from "./helpers/helpers.js";

async function walkthrough() {
  // Pursuit Curriculum is set as the repo to copy FROM
  // This variable is created to help make code more readable
  const templateOwner = baseOrgURL;

  // Get started
  console.log("Welcome! You can use <control> + c to cancel at any time");

  // Check for correct login
  const isUserLoggedIn = await loginCheck();
  // Octokit does auth/permissions under the hood
  // The correct user and credentials must be set before proceeding
  if (!isUserLoggedIn) {
    console.log("Bye");
    // return is the express ticket out of the walkthrough function
    return;
  }

  console.log(`You're logged in as:`, isUserLoggedIn);
  // functions starting with confirm utilize inquirer
  const correctUserName = await confirmLogin(isUserLoggedIn);

  if (!correctUserName) {
    console.log("Bye");
    return;
  }

  // Continue by selecting the org to SEND copies
  console.log(`You will be copying from the organization ${templateOwner}`);
  // functions starting with select utilize inquirer
  let orgs = await getOrgNames(enterprise);
  const selectedOrg = await selectOrg(baseOrgName, orgs);
  const className = selectedOrg.name;
  const classURL = selectedOrg.url;
  if (!className) {
    console.log("No class by that name was found.");
    console.log("Bye");
    return;
  }

  // Now, select the unit
  let selectedUnitName = await selectUnit(units);
  // Give user an exit if they can't select a unit
  if (!selectedUnitName) {
    selectedUnitName = await selectCustomUnit();
  }

  // Get the data for Canvas from YML
  // Since the Canvas course is created from the YML file
  // The YML file should serve as the one source of truth
  const canvasAssignments = await getConfigByUnit(
    baseOrgURL,
    selectedUnitName,
    "config.yaml"
  );
  if (canvasAssignments.length === 0) {
    console.log("No assignments found on Canvas. Check configurations");
    return;
  }

  // NEW Inquirer - confirm
  // Do you want to fork the {unit} content repository now?
  const confirmedforkContent = await confirmForkContent(selectedUnitName);
  if (confirmedforkContent) {
    // template repo will be in format unit-{topic}
    // find the template repo first - needs template owner, template repo name
    const contentRepo = await getContentRepo(baseOrgURL, selectedUnitName);
    // New API request - needs template owner, template repo, clssname
    if (!contentRepo.repository.name) {
      console.log("No repository found. Please check configurations");
      return;
    } else {
      console.log(`${contentRepo.repository.name} found`);
    }
    // Proceed
    const proceedFork = await askProceed();
    if (!proceedFork) {
      console.log("Ok, no fork will be created at this time");
    } else {
      await forkContentRepoToNewClass(
        baseOrgURL,
        classURL,
        contentRepo.repository.name,
        selectedUnitName
      );
    }
  }

  console.log(
    "Next, you will be guided to make template repositories for labs, projects, practice, and assessments"
  );
  const confirmedTemplateCopyContent = await confirmTemplateCopyContent(
    selectedUnitName
  );

  if (!confirmedTemplateCopyContent) {
    console.log("Ok, no template copying this time. Bye!");
    return;
  }

  // Get the list of available repositories for the unit
  const repoList = await getReposByTopic(templateOwner, selectedUnitName);
  // Sanity check, allow user to gut check that approximate correct number of repos is available
  console.log(`${repoList.length} repositories found for ${selectedUnitName}`);
  if (repoList.length === 0) {
    console.log(
      "There was a problem retrieving the repositories. Please confirm correct topic/unit name."
    );
    return;
  }

  // Validate repo name list against yaml file from Canvas/one source of truth
  // Give user opportunity to review
  // canvasAssignments is an array of objects coming from the yml file
  const matchedResources = resourceMatching(canvasAssignments, repoList);
  console.log(
    "Use the following information to make sure the correct things exist and are named properly to ensure correct links and resources are copied"
  );
  console.log(
    `The following repositories have a matching assignment on Canvas. (YAY)`
  );
  console.log(matchedResources.matches);
  console.log(
    `The following Canvas assignments from the yml file have an activity type of repository, but do not have a matching repository (Maybe,Uh-oh). If the repository is on GitHub, but not on this list. Check that the correct topic has been added to the template. `
  );
  console.log(matchedResources.doesNotExistGitHub);
  console.log(`The following resources only exist on GitHub (Might be OK)`);
  console.log(matchedResources.doesNotExistCanvas);

  const proceed = await askProceed();
  if (!proceed) {
    console.log("Bye");
    return;
  }

  // Now the user can select the repos they would like to copy over
  const selectedRepos = await selectRepos(repoList);
  console.log(`${selectedRepos.length} selected`);
  console.log(selectedRepos);

  // Confirm again
  console.log("The next step will be to copy the repositories");
  const proceedAgain = await askProceed();
  if (!proceedAgain) {
    console.log("Bye");
    return;
  }

  // grand finale - actually copy stuff over
  let success = await copyReposToNewClass(
    templateOwner,
    classURL,
    selectedRepos,
    selectedUnitName
  );

  console.log("You copied the following repositories", success.repos);
  if (!success.status) {
    console.log(
      "Sorry, something did not go as planned. Please recheck all the details and try again"
    );
  } else {
    console.log(`💫 You are done with the templates.💫`);
  }
}

walkthrough();
