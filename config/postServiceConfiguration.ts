class PostServiceConfigurationClass {
  getPostsUrl(): string {
    return `${process.env.URL_API || ''}${process.env.POSTS || ''}`;
  }

  getPostByIdUrl(id: string | number): string {
    const postsUrl = `${process.env.URL_API || ''}${process.env.POSTS || ''}`;
    return postsUrl.concat(String(id));
  }

  getAuthorByIdUrl(id: string | number): string {
    const authorUrl = `${process.env.URL_API || ''}${process.env.AUTHORS || ''}`;
    return authorUrl.concat(String(id));
  }
}

export const PostServiceConfiguration = new PostServiceConfigurationClass();
