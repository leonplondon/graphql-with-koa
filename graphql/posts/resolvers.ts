import * as getPostByIdUseCase from '../../useCases/posts/getPostByIdUseCase';
import * as getAllPostsUseCase from '../../useCases/posts/getAllPostsUserCase';
import * as getAuthorByIdUseCase from '../../useCases/authors/getAuthorByIdUseCase';
import { Resolvers } from '../generated/graphql';

export const resolvers: Resolvers = {
  Query: {
    posts: async () => getAllPostsUseCase.findAll(),
    post: async (_root, { id }) => getPostByIdUseCase.findById(id),
  },
  Post: {
    author: async ({ userId }) => getAuthorByIdUseCase.findById(userId),
  },
  Mutation: {
    createPost: async (_root, { post }) => post.title,
  },
};
