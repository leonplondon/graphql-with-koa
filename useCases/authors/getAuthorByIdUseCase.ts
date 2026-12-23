import axios from 'axios';
import { PostServiceConfiguration } from '../../config';

export const findById = async (id: string | number): Promise<any> => axios
  .get(PostServiceConfiguration.getAuthorByIdUrl(id))
  .then((data) => data.data);
