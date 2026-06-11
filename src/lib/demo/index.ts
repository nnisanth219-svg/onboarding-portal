import { DEMO_USER } from './credentials';

export { DEMO_USER, DEMO_SEED_VERSION } from './credentials';
export {
  DEMO_EMPLOYEES,
  DEMO_TASKS,
  DEMO_DOCUMENTS,
  DEMO_REPORTS,
  DEMO_SETTINGS,
  DEMO_TEAM,
} from './sample-data';

export type DemoCredentials = typeof DEMO_USER;

export function getDemoCredentials(): DemoCredentials {
  return DEMO_USER;
}
