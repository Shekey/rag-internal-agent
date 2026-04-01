// Rule: no-process-env-in-services
const noProcessEnvInServices = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Enforce importing env vars from @/env instead of process.env in service files',
      recommended: 'error',
    },
    messages: {
      noProcessEnvInServices:
        'Use `import env from "@/env"` instead of accessing process.env directly in service files',
    },
  },
  create(context) {
    const filename = context.filename;
    const isServiceFile = filename.includes('/services/') && filename.endsWith('.ts');

    if (!isServiceFile) {
      return {};
    }

    return {
      MemberExpression(node) {
        if (
          node.object?.type === 'Identifier' &&
          node.object?.name === 'process' &&
          node.property?.name === 'env'
        ) {
          context.report({
            node,
            messageId: 'noProcessEnvInServices',
          });
        }
      },
    };
  },
};

// Rule: require-error-service-in-catch
const requireErrorServiceInCatch = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Enforce errorService.handleApiError() call in API route catch blocks',
      recommended: 'error',
    },
    messages: {
      missingErrorService:
        'API route catch blocks must call errorService.handleApiError(error, statusCode) before returning',
    },
  },
  create(context) {
    const filename = context.filename;
    const isApiRoute = filename.includes('/app/api/') && filename.endsWith('.ts');

    if (!isApiRoute) {
      return {};
    }

    return {
      CatchClause(node) {
        const blockBody = node.body?.body || [];
        const hasErrorServiceCall = blockBody.some((stmt) => {
          return containsErrorServiceCall(stmt);
        });

        if (!hasErrorServiceCall) {
          context.report({
            node,
            messageId: 'missingErrorService',
          });
        }
      },
    };
  },
};

function containsErrorServiceCall(node) {
  if (!node) return false;

  if (node.type === 'ExpressionStatement') {
    return isErrorServiceCall(node.expression);
  }

  if (node.type === 'ReturnStatement') {
    return false;
  }

  if (node.body && Array.isArray(node.body)) {
    return node.body.some((n) => containsErrorServiceCall(n));
  }

  return false;
}

function isErrorServiceCall(expr) {
  if (expr?.type === 'CallExpression') {
    const callee = expr.callee;
    if (
      callee?.type === 'MemberExpression' &&
      callee?.object?.name === 'errorService' &&
      callee?.property?.name === 'handleApiError'
    ) {
      return true;
    }
  }

  return false;
}

// Rule: api-cookies-nextresponse
const apiCookiesNextResponse = {
  meta: {
    type: 'problem',
    fixable: 'code',
    docs: {
      description: 'Enforce NextResponse.json() instead of Response.json() in API routes',
      recommended: 'error',
    },
    messages: {
      useNextResponse:
        'Use NextResponse.json() instead of Response.json() in API routes to enable cookie setting',
    },
  },
  create(context) {
    const filename = context.filename;
    const isApiRoute = filename.includes('/app/api/') && filename.endsWith('.ts');

    if (!isApiRoute) {
      return {};
    }

    return {
      CallExpression(node) {
        const callee = node.callee;

        if (
          callee?.type === 'MemberExpression' &&
          callee?.object?.type === 'Identifier' &&
          callee?.object?.name === 'Response' &&
          callee?.property?.name === 'json'
        ) {
          context.report({
            node,
            messageId: 'useNextResponse',
            fix(fixer) {
              return fixer.replaceText(callee.object, 'NextResponse');
            },
          });
        }
      },
    };
  },
};

// Rule: route-guards-array
const routeGuardsArray = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Enforce guards as array (GuardEntry[]) instead of single string in route config',
      recommended: 'error',
    },
    messages: {
      useGuardsArray:
        'Use `guards: GuardEntry[]` array pattern instead of single `guard` field. Example: `guards: [{ type: "auth", redirectTo: "LOGIN" }]`',
      guardsNotArray:
        'The `guards` field must be an array of GuardEntry objects, not a string. Use: `guards: [{ type: "auth", redirectTo: "LOGIN" }]`',
    },
  },
  create(context) {
    const filename = context.filename;
    const isRouteConfig = filename.includes('route-config') && filename.endsWith('.ts');

    if (!isRouteConfig) {
      return {};
    }

    return {
      Property(node) {
        if (node.key?.name === 'guard') {
          context.report({
            node,
            messageId: 'useGuardsArray',
          });
        }

        if (node.key?.name === 'guards') {
          if (node.value?.type === 'Literal') {
            context.report({
              node: node.value,
              messageId: 'guardsNotArray',
            });
          }
        }
      },
    };
  },
};

export const customRules = {
  rules: {
    'no-process-env-in-services': noProcessEnvInServices,
    'require-error-service-in-catch': requireErrorServiceInCatch,
    'api-cookies-nextresponse': apiCookiesNextResponse,
    'route-guards-array': routeGuardsArray,
  },
};

export default customRules;
