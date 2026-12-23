import axios from 'axios';
import { PostServiceConfiguration } from '../../config';

export const findAll = async (): Promise<any[]> => axios
  .get(PostServiceConfiguration.getPostsUrl())
  .then((data) => data.data);
