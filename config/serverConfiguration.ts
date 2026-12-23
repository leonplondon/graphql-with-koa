class ServerConfigurationClass {
  getPort(): string | number {
    return process.env.PORT || 3000;
  }
}

export const ServerConfiguration = new ServerConfigurationClass();
