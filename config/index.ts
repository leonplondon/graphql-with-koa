import * as dotEnv from 'dotenv';

dotEnv.config({
  debug: process.env.NODE_ENV !== 'production',
});

export { ServerConfiguration } from './serverConfiguration';
export { PostServiceConfiguration } from './postServiceConfiguration';
