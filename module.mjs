import { appRoot } from '@prisma/composer';
import web from './service.mjs';

export default appRoot('yangleiily-github-io', ({ provision }) => {
  provision(web);
});
