/// <reference types="vite/client" />

declare namespace google {
  namespace accounts {
    namespace oauth2 {
      interface TokenClient {
        requestAccessToken(options?: { prompt?: string }): void;
      }
      function initTokenClient(config: {
        client_id: string;
        scope: string;
        callback: (response: { access_token: string; error?: string }) => void;
      }): TokenClient;
      function revoke(token: string, callback: () => void): void;
    }
  }
}

declare namespace gapi {
  function load(api: string, callback: () => void): void;
  namespace client {
    function init(config: object): Promise<void>;
  }
}
