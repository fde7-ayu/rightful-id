self.__MIDDLEWARE_MATCHERS = [
  {
    "regexp": "^\\/ui\\/v2\\/login(?:\\/(_next\\/data\\/[^/]{1,}))?\\/\\.well-known(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/.well-known/:path*"
  },
  {
    "regexp": "^\\/ui\\/v2\\/login(?:\\/(_next\\/data\\/[^/]{1,}))?\\/oauth(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/oauth/:path*"
  },
  {
    "regexp": "^\\/ui\\/v2\\/login(?:\\/(_next\\/data\\/[^/]{1,}))?\\/oidc(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/oidc/:path*"
  },
  {
    "regexp": "^\\/ui\\/v2\\/login(?:\\/(_next\\/data\\/[^/]{1,}))?\\/idps\\/callback(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/idps/callback/:path*"
  },
  {
    "regexp": "^\\/ui\\/v2\\/login(?:\\/(_next\\/data\\/[^/]{1,}))?\\/saml(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/saml/:path*"
  },
  {
    "regexp": "^\\/ui\\/v2\\/login(?:\\/(_next\\/data\\/[^/]{1,}))?(?:\\/((?:[^\\/#\\?]+?)(?:\\/(?:[^\\/#\\?]+?))*))?(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/:path*"
  }
];self.__MIDDLEWARE_MATCHERS_CB && self.__MIDDLEWARE_MATCHERS_CB()