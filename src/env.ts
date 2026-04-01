const requiredVars = {
  JWT_SECRET: process.env.JWT_SECRET,
} as const;

for (const [key, value] of Object.entries(requiredVars)) {
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
}

export const env = {
  JWT_SECRET: requiredVars.JWT_SECRET as string,
  NODE_ENV: (process.env.NODE_ENV ?? 'development') as 'development' | 'production' | 'test',
} as const;
