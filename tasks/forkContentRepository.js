import getContentRepo from "../api/getContentRepo.js";
import forkContentRepoToNewClass from "../api/forkRepository.js";
import { askProceed, confirmForkContent } from "../ui/cli.js";
////////////////////////////////////////
// Distinguish what console.logs should appear on command line
const inform = console.log;
////////////////////////////////////////
export default async function forkContentRepository(
  baseOrgURL,
  selectedUnitName,
  selectedClassOrg
) {
  const confirmedForkContent = await confirmForkContent(selectedUnitName);
  if (confirmedForkContent) {
    // template repo will be in format unit-{topic}
    // find the template repo first - needs template owner, template repo name
    const contentRepo = await getContentRepo(baseOrgURL, selectedUnitName);
    // New API request - needs template owner, template repo, className
    if (!contentRepo.repository.name) {
      inform("No repository found. Please check configurations");
      return;
    } else {
      inform(`${contentRepo.repository.name} found`);
    }
    // Proceed, prior to any POST or PUT action ask to proceed
    const proceedFork = await askProceed();
    if (!proceedFork) {
      inform("Ok, no fork will be created at this time");
    } else {
      await forkContentRepoToNewClass(
        baseOrgURL,
        selectedClassOrg.url,
        contentRepo.repository.name,
        selectedUnitName
      );
    }
  }
}
