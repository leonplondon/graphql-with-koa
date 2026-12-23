import { mergeResolvers } from '@graphql-tools/merge';
import { resolvers as authorResolvers } from './authors/resolvers';
import { resolvers as postResolvers } from './posts/resolvers';

const baseResolvers = {
  Query: {
    _empty: () => true,
  },
  Mutation: {
    _empty: () => true,
  },
  Subscription: {
    _empty: () => true,
  },
};

export const resolvers = mergeResolvers([
  baseResolvers,
  authorResolvers,
  postResolvers,
]);
