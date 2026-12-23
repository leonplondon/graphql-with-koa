import loggerCreator from '../../logger';
import * as authorByIdUseCase from '../../useCases/authors/getAuthorByIdUseCase';
import { Resolvers } from '../generated/graphql';

const logger = loggerCreator(__filename);

export const resolvers: Resolvers = {
  Query: {
    author: async (_root, { filter: { id } }) => {
      logger.info('Gonna execute author query', { authorId: id });
      return authorByIdUseCase.findById(id);
    },
  },
};
