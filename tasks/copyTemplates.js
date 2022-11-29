import {
  askProceed,
  confirmTemplateCopyContent,
  selectRepos,
} from "../ui/cli.js";
import getReposByTopic from "../api/getReposByTopic.js";
import { resourceMatching } from "../helpers/helpers.js";
import copyReposToNewOrg from "../api/copyReposToNewOrg.js";
import getConfigByUnit from "../api/getUnitYML.js";

////////////////////////////////////////
// Distinguish what console.logs should appear on command line
const inform = console.log;
////////////////////////////////////////

export default async function copyTemplates(
  baseOrgURL,
  selectedUnitName,
  selectedClassOrg,
  configFileName
) {
  const classURL = selectedClassOrg.url;
  // Before taking any write/update action, confirm with user one more time
  const confirmedTemplateCopyContent = await confirmTemplateCopyContent(
    selectedUnitName
  );
  if (!confirmedTemplateCopyContent) {
    inform("Ok, no template copying this time. Bye!");
    return;
  }
  // Get the Canvas assignments from the config.yaml file provided in the content repository
  const canvasAssignments = await getConfigByUnit(
    baseOrgURL,
    selectedUnitName,
    configFileName
  );
  if (canvasAssignments.length === 0) {
    inform(
      "No assignments found on Canvas or there was an error with the config.yaml. Check configurations"
    );
    return;
  }

  // Get the list of available repositories for the unit
  // third argument is whether or not to include repos that have the topic WIP
  const repoList = await getReposByTopic(baseOrgURL, selectedUnitName, false);
  inform(`${repoList.length} repositories found for ${selectedUnitName}`);
  if (repoList.length === 0) {
    inform(
      "There was a problem retrieving the repositories. Please confirm correct topic/unit name."
    );
    return;
  }

  // Validate repo name list against yaml file from Canvas/one source of truth
  // Give user opportunity to review
  // canvasAssignments is an array of objects coming from the yml file
  const matchedResources = resourceMatching(canvasAssignments, repoList);
  inform(
    "Ensure the correct links and resources are copied by verifying the list below."
  );
  inform(
    "🟩 The following repositories have a matching assignment in the `config.yaml` file:"
  );
  inform(matchedResources.matches);
  inform(
    "🟨 The following resources only exist on GitHub, not in the `.yaml` file`:"
  );
  inform(matchedResources.doesNotExistCanvas);
  inform(
    "🟥 The following assignments from the `.yaml` file have an activity type of repository, but do not have a matching repository. If the repository is on GitHub, but not on this list, check that the correct topic has been added to the template repository. Repositories with a topic of 'wip' will also be included in this list."
  );
  inform(matchedResources.doesNotExistGitHub);

  const proceed = await askProceed();
  if (!proceed) {
    // return to menu
    return;
  }

  // Now the user can select the repos they would like to copy over
  const selectedRepos = await selectRepos(repoList);
  inform(`${selectedRepos.length} selected.`);
  inform(selectedRepos);

  // Confirm again
  inform("The next step will be to copy the repositories.");
  const proceedAgain = await askProceed();
  if (!proceedAgain) {
    // return to menu
    return;
  }

  // Grand finale - actually copy stuff over
  let success = await copyReposToNewOrg(
    baseOrgURL,
    classURL,
    selectedRepos,
    selectedUnitName
  );
  return success;
}
